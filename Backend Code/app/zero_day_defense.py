"""
Enhanced Zero-Day Prevention Module for Mancunian Trades API
Implements advanced security measures and threat detection
"""

import hashlib
import hmac
import secrets
import re
import time
import json
import math
from typing import Dict, List, Optional, Any, Set, Tuple
from datetime import datetime, timedelta
from collections import defaultdict, deque
from fastapi import HTTPException, Request, Depends
from fastapi.security import HTTPBearer
import ipaddress
import logging
import uuid
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
import base64
import os

logger = logging.getLogger(__name__)

class ZeroDayDefense:
    """Advanced zero-day attack prevention and detection"""

    def __init__(self):
        # Initialize base key material (32 raw bytes) for both Fernet + AESGCM derivation
        self.KEY = os.urandom(32)
        self.fernet = Fernet(base64.urlsafe_b64encode(self.KEY))

        # Behavioral analysis
        self.request_patterns: Dict[str, List[Dict]] = defaultdict(list)
        self.suspicious_patterns: Set[str] = set()
        self.anomaly_scores: Dict[str, float] = defaultdict(float)

        # Request fingerprinting
        self.known_fingerprints: Set[str] = set()
        self.suspicious_fingerprints: Dict[str, int] = defaultdict(int)

        # Payload analysis
        self.payload_signatures: Dict[str, Set[str]] = defaultdict(set)
        self.malicious_payloads: Set[str] = set()

        # Rate limiting with adaptive thresholds
        self.rate_limits: Dict[str, Tuple[int, timedelta]] = {
            'default': (100, timedelta(minutes=1)),
            'auth': (5, timedelta(minutes=1)),
            'api': (1000, timedelta(minutes=1))
        }

        # Adaptive security levels
        self.threat_levels = {
            'LOW': 1,
            'MEDIUM': 2,
            'HIGH': 3,
            'CRITICAL': 4
        }
        self.current_threat_level = self.threat_levels['LOW']

        # Expose thresholds as instance attributes for middleware compatibility
        # (security.py references zero_day_defense.THREAT_THRESHOLD / CRITICAL_THRESHOLD)
        self.THREAT_THRESHOLD = 0.7
        self.CRITICAL_THRESHOLD = 0.9

        # Initialize encryption for sensitive data
        self.setup_encryption()

    def setup_encryption(self):
        """Set up encryption for sensitive data"""
        # Use a persistent salt (generate once per process); in production persist externally
        salt = getattr(self, 'salt', None) or os.urandom(16)
        self.salt = salt
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,
            salt=salt,
            iterations=100000,
        )
        # Derive a raw 32-byte key directly (AESGCM expects 16/24/32 bytes raw, not base64 text)
        self.encryption_key = kdf.derive(self.KEY)
        self.aesgcm = AESGCM(self.encryption_key)

    def encrypt_sensitive_data(self, data: str) -> str:
        """Encrypt sensitive data with AESGCM"""
        try:
            # Fresh nonce per encryption; prepend for storage
            nonce = os.urandom(12)
            encrypted = self.aesgcm.encrypt(nonce, data.encode(), None)
            return base64.b64encode(nonce + encrypted).decode('utf-8')
        except Exception as e:
            logger.error(f"Encryption error: {str(e)}")
            raise HTTPException(status_code=500, detail="Security error")

    def decrypt_sensitive_data(self, encrypted_data: str) -> str:
        """Decrypt sensitive data"""
        try:
            decoded = base64.b64decode(encrypted_data.encode())
            nonce, ciphertext = decoded[:12], decoded[12:]
            decrypted = self.aesgcm.decrypt(nonce, ciphertext, None)
            return decrypted.decode('utf-8')
        except Exception as e:
            logger.error(f"Decryption error: {str(e)}")
            raise HTTPException(status_code=500, detail="Security error")

    def generate_request_fingerprint(self, request: Request) -> str:
        """Generate unique fingerprint for request pattern"""
        components = [
            request.method,
            str(request.url),
            request.headers.get('user-agent', ''),
            request.headers.get('accept', ''),
            request.headers.get('accept-encoding', ''),
            request.headers.get('accept-language', '')
        ]
        fingerprint = hashlib.sha256('|'.join(components).encode()).hexdigest()
        return fingerprint

    def analyze_request_pattern(self, request: Request, client_ip: str):
        """Analyze request patterns for anomalies"""
        try:
            # Generate request fingerprint
            fingerprint = self.generate_request_fingerprint(request)
            
            # Store request pattern
            pattern = {
                'timestamp': datetime.now(),
                'method': request.method,
                'path': str(request.url.path),
                'fingerprint': fingerprint
            }
            self.request_patterns[client_ip].append(pattern)
            
            # Clean old patterns
            self._clean_old_patterns(client_ip)
            
            # Calculate anomaly score
            anomaly_score = self._calculate_anomaly_score(client_ip, pattern)
            self.anomaly_scores[client_ip] = anomaly_score
            
            # Check for suspicious patterns
            if anomaly_score > 0.7:  # Threshold for suspicious activity
                self.suspicious_patterns.add(client_ip)
                logger.warning(f"High anomaly score detected for IP {client_ip}: {anomaly_score}")
                
            # Track fingerprint frequency
            if fingerprint not in self.known_fingerprints:
                self.suspicious_fingerprints[fingerprint] += 1
                if self.suspicious_fingerprints[fingerprint] > 3:
                    self.known_fingerprints.add(fingerprint)
            
            return anomaly_score
            
        except Exception as e:
            logger.error(f"Pattern analysis error: {str(e)}")
            return 1.0  # Return high anomaly score on error

    def _clean_old_patterns(self, client_ip: str):
        """Remove patterns older than 1 hour"""
        cutoff = datetime.now() - timedelta(hours=1)
        self.request_patterns[client_ip] = [
            pattern for pattern in self.request_patterns[client_ip]
            if pattern['timestamp'] > cutoff
        ]

    def _calculate_anomaly_score(self, client_ip: str, current_pattern: dict) -> float:
        """Calculate anomaly score based on historical patterns"""
        if len(self.request_patterns[client_ip]) < 2:
            return 0.0
            
        # Analyze request frequency
        timestamps = [p['timestamp'] for p in self.request_patterns[client_ip]]
        time_diffs = [(timestamps[i] - timestamps[i-1]).total_seconds() 
                     for i in range(1, len(timestamps))]
        
        if not time_diffs:
            return 0.0
            
        avg_time_diff = sum(time_diffs) / len(time_diffs)
        frequency_score = 1.0 if avg_time_diff < 0.1 else 0.0
        
        # Analyze path patterns
        paths = [p['path'] for p in self.request_patterns[client_ip]]
        unique_paths = len(set(paths))
        path_score = 1.0 if unique_paths > 20 else unique_paths / 20.0
        
        # Analyze method patterns
        methods = [p['method'] for p in self.request_patterns[client_ip]]
        method_diversity = len(set(methods))
        method_score = 1.0 if method_diversity > 3 else method_diversity / 3.0
        
        # Combine scores with weights
        total_score = (
            frequency_score * 0.4 +
            path_score * 0.3 +
            method_score * 0.3
        )
        
        return min(1.0, total_score)

    def analyze_payload(self, payload: str) -> Tuple[bool, float]:
        """Analyze request payload for potential threats"""
        try:
            # Generate payload signature
            signature = self._generate_payload_signature(payload)
            
            # Check known malicious payloads
            if signature in self.malicious_payloads:
                return True, 1.0
            
            # Calculate threat score
            threat_score = 0.0
            
            # Check for code injection patterns
            if re.search(r'(\b)(on\S+)(\s*=)', payload):
                threat_score += 0.3
            
            # Check for SQL injection patterns
            if re.search(r'(\b)(union|select|insert|update|delete|drop)(\b)', payload.lower()):
                threat_score += 0.3
            
            # Check for file inclusion
            if re.search(r'(\b)(include|require|load|import)(\b)', payload.lower()):
                threat_score += 0.2
            
            # Check for system commands
            if re.search(r'(\b)(system|exec|eval|shell|cmd)(\b)', payload.lower()):
                threat_score += 0.4
            
            # Add signature to known payloads if threatening
            if threat_score > 0.7:
                self.malicious_payloads.add(signature)
            
            return threat_score > 0.7, threat_score
            
        except Exception as e:
            logger.error(f"Payload analysis error: {str(e)}")
            return True, 1.0

    def _generate_payload_signature(self, payload: str) -> str:
        """Generate unique signature for payload"""
        return hashlib.sha256(payload.encode()).hexdigest()

    async def check_zero_day_defense(self, request: Request) -> bool:
        """Comprehensive zero-day attack check"""
        try:
            client_ip = request.client.host if request.client else 'unknown'
            
            # 1. Analyze request pattern
            anomaly_score = self.analyze_request_pattern(request, client_ip)
            
            # 2. Check request body if present
            is_threat = False
            threat_score = 0.0
            
            if request.method in ['POST', 'PUT', 'PATCH']:
                body = await request.body()
                if body:
                    body_text = body.decode('utf-8', errors='ignore')
                    is_threat, threat_score = self.analyze_payload(body_text)
            
            # 3. Adjust threat level based on findings
            self._adjust_threat_level(anomaly_score, threat_score)
            
            # 4. Take action based on threat level
            if is_threat or anomaly_score > 0.8 or self.current_threat_level >= self.threat_levels['HIGH']:
                logger.critical(
                    f"Potential zero-day attack detected from {client_ip}. "
                    f"Anomaly Score: {anomaly_score}, Threat Score: {threat_score}"
                )
                return False
            
            return True
            
        except Exception as e:
            logger.error(f"Zero-day defense error: {str(e)}")
            return False

    def _adjust_threat_level(self, anomaly_score: float, threat_score: float):
        """Adjust system threat level based on detected activities"""
        max_score = max(anomaly_score, threat_score)
        
        if max_score > 0.9:
            self.current_threat_level = self.threat_levels['CRITICAL']
        elif max_score > 0.7:
            self.current_threat_level = self.threat_levels['HIGH']
        elif max_score > 0.5:
            self.current_threat_level = self.threat_levels['MEDIUM']
        else:
            # Gradually reduce threat level if no high scores
            if self.current_threat_level > self.threat_levels['LOW']:
                self.current_threat_level -= 1

    def get_security_report(self) -> dict:
        """Generate security status report"""
        return {
            'threat_level': self.current_threat_level,
            'suspicious_ips': len(self.suspicious_patterns),
            'known_attack_patterns': len(self.malicious_payloads),
            'monitored_ips': len(self.request_patterns),
            'encrypted_channels': self.encryption_key is not None,
            'timestamp': datetime.now().isoformat()
        }

    async def analyze_request(self, request: Request) -> float:
        """Analyze request for zero-day threats and return threat score"""
        client_ip = request.client.host if request.client else 'unknown'
        anomaly_score = self.analyze_request_pattern(request, client_ip)
        
        # Analyze headers for anomalies
        headers_score = self._analyze_headers(request.headers)
        
        # Get body score if present
        body_score = 0.0
        if request.method in ['POST', 'PUT', 'PATCH']:
            body = await request.body()
            if body:
                body_text = body.decode('utf-8', errors='ignore')
                _, body_score = self.analyze_payload(body_text)
        
        # Combine scores with weights
        final_score = (
            anomaly_score * 0.4 +
            headers_score * 0.3 +
            body_score * 0.3
        )
        
        return min(1.0, final_score)

    def _analyze_headers(self, headers: dict) -> float:
        """Analyze request headers for suspicious patterns"""
        score = 0.0
        
        # Check for common security headers
        security_headers = {
            'x-forwarded-for',
            'x-real-ip',
            'x-forwarded-proto',
            'x-frame-options',
            'x-content-type-options',
            'x-xss-protection'
        }
        
        # Missing security headers increase score
        for header in security_headers:
            if header not in headers:
                score += 0.1
        
        # Check for suspicious user agent
        user_agent = headers.get('user-agent', '').lower()
        suspicious_agents = ['curl', 'python', 'wget', 'postman', 'insomnia']
        if any(agent in user_agent for agent in suspicious_agents):
            score += 0.2
        
        return min(1.0, score)

    async def record_attack_pattern(self, request: Request, score: float):
        """Record attack pattern for future detection"""
        try:
            pattern = {
                'timestamp': datetime.now().isoformat(),
                'method': request.method,
                'path': str(request.url),
                'headers': dict(request.headers),
                'score': score,
                'threat_level': self.current_threat_level
            }
            
            # Encrypt and store pattern
            pattern_json = json.dumps(pattern)
            encrypted_pattern = self.encrypt_sensitive_data(pattern_json)
            
            # Store in a way that can be analyzed later
            pattern_id = str(uuid.uuid4())
            self.payload_signatures['attacks'].add(encrypted_pattern)
            
            logger.info(f"Attack pattern recorded: {pattern_id}")
            
        except Exception as e:
            logger.error(f"Error recording attack pattern: {str(e)}")

    async def get_defense_action(self, threat_score: float) -> dict:
        """Get recommended defense action based on threat score"""
        action = {
            'block_request': False,
            'block_subnet': False,
            'alert_level': 'LOW',
            'duration': timedelta(minutes=30)
        }
        
        if threat_score > 0.9:
            action.update({
                'block_request': True,
                'block_subnet': True,
                'alert_level': 'CRITICAL',
                'duration': timedelta(days=7)
            })
        elif threat_score > 0.7:
            action.update({
                'block_request': True,
                'block_subnet': False,
                'alert_level': 'HIGH',
                'duration': timedelta(days=1)
            })
        elif threat_score > 0.5:
            action.update({
                'block_request': True,
                'block_subnet': False,
                'alert_level': 'MEDIUM',
                'duration': timedelta(hours=1)
            })
        
        return action

    async def block_subnet(self, ip: str):
        """Block entire subnet for severe threats"""
        try:
            # Parse IP address
            ip_obj = ipaddress.ip_address(ip)
            if isinstance(ip_obj, ipaddress.IPv4Address):
                subnet = ipaddress.ip_network(f"{ip_obj}/24", strict=False)
            else:
                subnet = ipaddress.ip_network(f"{ip_obj}/64", strict=False)
            
            # Add subnet to blocked list
            self.suspicious_patterns.add(str(subnet))
            logger.warning(f"Blocked subnet {subnet} due to severe threat")
            
        except Exception as e:
            logger.error(f"Error blocking subnet: {str(e)}")

    async def analyze_token(self, token: str) -> dict:
        """Analyze token for potential threats"""
        result = {
            'is_suspicious': False,
            'threat_score': 0.0
        }
        
        try:
            # Check token length
            if len(token) < 32:
                result['is_suspicious'] = True
                result['threat_score'] = 0.7
                return result
            
            # Check token format
            if not re.match(r'^[a-zA-Z0-9._-]+$', token):
                result['is_suspicious'] = True
                result['threat_score'] = 0.8
                return result
            
            # Check token entropy
            entropy = self._calculate_entropy(token)
            if entropy < 3.0:
                result['is_suspicious'] = True
                result['threat_score'] = 0.6
            
            return result
            
        except Exception as e:
            logger.error(f"Token analysis error: {str(e)}")
            return {'is_suspicious': True, 'threat_score': 1.0}

    def _calculate_entropy(self, text: str) -> float:
        """Calculate Shannon entropy of text"""
        if not text:
            return 0.0
        
        entropy = 0.0
        size = len(text)
        for x in range(256):
            p_x = text.count(chr(x)) / size
            if p_x > 0:
                entropy += - p_x * math.log2(p_x)
                
        return entropy

    async def analyze_websocket_activity(self, user_id: str) -> dict:
        """Analyze WebSocket activity for suspicious patterns"""
        result = {
            'is_suspicious': False,
            'requires_restriction': False,
            'anomaly_details': None
        }
        
        try:
            # Mock implementation - in production, analyze real WebSocket logs
            # and pattern detection based on user activity
            recent_connections = self.request_patterns.get(user_id, [])
            
            if len(recent_connections) > 50:  # Too many recent connections
                result.update({
                    'is_suspicious': True,
                    'requires_restriction': True,
                    'anomaly_details': 'Excessive connection attempts'
                })
            
            return result
            
        except Exception as e:
            logger.error(f"WebSocket activity analysis error: {str(e)}")
            return {
                'is_suspicious': True,
                'requires_restriction': True,
                'anomaly_details': 'Analysis error'
            }

    async def record_suspicious_token(self, token: str, analysis: dict):
        """Record suspicious token for pattern analysis"""
        try:
            pattern = {
                'timestamp': datetime.now().isoformat(),
                'token_hash': hashlib.sha256(token.encode()).hexdigest(),
                'threat_score': analysis.get('threat_score', 1.0)
            }
            
            # Encrypt and store
            pattern_json = json.dumps(pattern)
            encrypted_pattern = self.encrypt_sensitive_data(pattern_json)
            self.payload_signatures['suspicious_tokens'].add(encrypted_pattern)
            
        except Exception as e:
            logger.error(f"Error recording suspicious token: {str(e)}")

# Constants for threat thresholds
THREAT_THRESHOLD = 0.7
CRITICAL_THRESHOLD = 0.9

# Initialize zero-day defense
zero_day_defense = ZeroDayDefense()