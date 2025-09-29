#!/usr/bin/env python3
"""
Simple test runner for critical security functions
"""

import re
from typing import Optional

def detect_sql_injection(text: Optional[str]) -> bool:
    """Detect SQL injection patterns"""
    if not text:
        return False
    
    patterns = [
        r'(\%27)|(\')|(\-\-)|(\%23)|(#)',
        r'union.*select',
        r'insert\s+into',
        r'delete\s+from',
        r'drop\s+table'
    ]
    
    return any(re.search(pattern, text.lower(), re.IGNORECASE) for pattern in patterns)

def test_security_functions() -> bool:
    """Test critical security functions"""
    
    print("=== CRITICAL SECURITY FUNCTION TESTS ===\n")
    
    # Test SQL injection detection
    test_cases = [
        ('normal user input', False, 'Safe Input'),
        ('john@example.com', False, 'Email Address'),
        ('; DROP TABLE users; --', True, 'SQL Injection Attack'),
        ('1 OR 1=1--', True, 'SQL Injection Boolean'),
        ('UNION SELECT * FROM passwords', True, 'Union-based Injection'),
        ('My house address', False, 'Normal Description')
    ]
    
    all_passed = True
    
    for i, (test_input, expected, description) in enumerate(test_cases, 1):
        result = detect_sql_injection(test_input)
        status = 'PASS' if result == expected else 'FAIL'
        
        print(f"Test {i}: {description}")
        print(f"  Input: '{test_input}'")
        print(f"  Expected: {expected}, Got: {result}")
        print(f"  Status: {status}\n")
        
        if result != expected:
            all_passed = False
    
    print("=" * 50)
    print(f"OVERALL RESULT: {'ALL TESTS PASSED ✓' if all_passed else 'SOME TESTS FAILED ✗'}")
    print("=" * 50)
    
    return all_passed

if __name__ == '__main__':
    test_security_functions()