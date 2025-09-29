#!/usr/bin/env pwsh
# API Validation Script - Test live backend endpoints

param(
    [string]$BaseUrl = "http://localhost:3000",
    [string]$TestUser = "testuser@example.com",
    [string]$TestPassword = "TestPassword123",
    [switch]$Verbose
)

$ErrorActionPreference = "Stop"

Write-Host "🔧 API Endpoint Validation Script" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host "Testing against: $BaseUrl" -ForegroundColor Gray

# Global variables
$script:AuthToken = ""
$script:TestCustomerId = ""
$script:TestPartId = ""

function Write-TestResult {
    param($Test, $Success, $Message = "")
    
    if ($Success) {
        Write-Host "✅ $Test" -ForegroundColor Green
        if ($Verbose -and $Message) {
            Write-Host "   $Message" -ForegroundColor Gray
        }
    } else {
        Write-Host "❌ $Test" -ForegroundColor Red
        if ($Message) {
            Write-Host "   Error: $Message" -ForegroundColor Red
        }
    }
}

function Invoke-ApiRequest {
    param(
        [string]$Method,
        [string]$Endpoint,
        [object]$Body = $null,
        [hashtable]$Headers = @{},
        [switch]$ExpectError
    )
    
    $uri = "$BaseUrl$Endpoint"
    
    if ($script:AuthToken) {
        $Headers["Authorization"] = "Bearer $script:AuthToken"
    }
    
    $Headers["Content-Type"] = "application/json"
    
    try {
        $params = @{
            Uri = $uri
            Method = $Method
            Headers = $Headers
        }
        
        if ($Body) {
            $params.Body = ($Body | ConvertTo-Json -Depth 10)
        }
        
        $response = Invoke-RestMethod @params
        
        if ($Verbose) {
            Write-Host "   Request: $Method $Endpoint" -ForegroundColor Gray
            if ($Body) {
                Write-Host "   Body: $($Body | ConvertTo-Json -Compress)" -ForegroundColor Gray
            }
            Write-Host "   Response: $($response | ConvertTo-Json -Compress)" -ForegroundColor Gray
        }
        
        return @{
            Success = $true
            Data = $response
        }
    }
    catch {
        $errorMessage = $_.Exception.Message
        if ($_.Exception.Response) {
            try {
                $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
                $errorBody = $reader.ReadToEnd() | ConvertFrom-Json
                $errorMessage = $errorBody.message ?? $errorBody.error ?? $errorMessage
            }
            catch {}
        }
        
        if ($ExpectError) {
            return @{
                Success = $false
                Error = $errorMessage
            }
        }
        
        throw "API Error: $errorMessage"
    }
}

function Test-HealthEndpoint {
    Write-Host "`n🏥 Testing Health Endpoint..." -ForegroundColor Yellow
    
    try {
        $result = Invoke-ApiRequest -Method "GET" -Endpoint "/api/health"
        Write-TestResult "Health check" $result.Success $result.Data.message
        return $true
    }
    catch {
        Write-TestResult "Health check" $false $_.Exception.Message
        return $false
    }
}

function Test-UserRegistration {
    Write-Host "`n👤 Testing User Registration..." -ForegroundColor Yellow
    
    try {
        # Try to register a test user
        $userData = @{
            email = $TestUser
            password = $TestPassword
            name = "Test User"
            role = "homeowner"
        }
        
        $result = Invoke-ApiRequest -Method "POST" -Endpoint "/api/auth/register" -Body $userData
        Write-TestResult "User registration" $result.Success "User created successfully"
        return $true
    }
    catch {
        # User might already exist, which is fine for testing
        if ($_.Exception.Message -match "already exists") {
            Write-TestResult "User registration" $true "User already exists (expected for testing)"
            return $true
        } else {
            Write-TestResult "User registration" $false $_.Exception.Message
            return $false
        }
    }
}

function Test-UserLogin {
    Write-Host "`n🔑 Testing User Login..." -ForegroundColor Yellow
    
    try {
        $loginData = @{
            email = $TestUser
            password = $TestPassword
        }
        
        $result = Invoke-ApiRequest -Method "POST" -Endpoint "/api/auth/login" -Body $loginData
        
        if ($result.Success -and $result.Data.token) {
            $script:AuthToken = $result.Data.token
            Write-TestResult "User login" $true "Token received"
            return $true
        } else {
            Write-TestResult "User login" $false "No token received"
            return $false
        }
    }
    catch {
        Write-TestResult "User login" $false $_.Exception.Message
        return $false
    }
}

function Test-CustomerManagement {
    Write-Host "`n👥 Testing Customer Management..." -ForegroundColor Yellow
    
    # Test create customer
    try {
        $customerData = @{
            name = "Test Customer"
            email = "testcustomer@example.com"
            phoneNumber = "1234567890"
            address = "123 Test Street, Test City"
            notes = "Test customer for API validation"
        }
        
        $result = Invoke-ApiRequest -Method "POST" -Endpoint "/api/customers" -Body $customerData
        
        if ($result.Success -and $result.Data.customer) {
            $script:TestCustomerId = $result.Data.customer.id
            Write-TestResult "Create customer" $true "Customer ID: $script:TestCustomerId"
        } else {
            Write-TestResult "Create customer" $false "No customer returned"
            return $false
        }
    }
    catch {
        Write-TestResult "Create customer" $false $_.Exception.Message
        return $false
    }
    
    # Test list customers
    try {
        $result = Invoke-ApiRequest -Method "GET" -Endpoint "/api/customers"
        Write-TestResult "List customers" $result.Success "Found $($result.Data.customers.Count) customers"
    }
    catch {
        Write-TestResult "List customers" $false $_.Exception.Message
        return $false
    }
    
    # Test get specific customer
    try {
        $result = Invoke-ApiRequest -Method "GET" -Endpoint "/api/customers/$script:TestCustomerId"
        Write-TestResult "Get customer details" $result.Success "Customer: $($result.Data.customer.name)"
    }
    catch {
        Write-TestResult "Get customer details" $false $_.Exception.Message
        return $false
    }
    
    # Test update customer
    try {
        $updateData = @{
            name = "Updated Test Customer"
            notes = "Updated notes"
        }
        
        $result = Invoke-ApiRequest -Method "PUT" -Endpoint "/api/customers/$script:TestCustomerId" -Body $updateData
        Write-TestResult "Update customer" $result.Success "Customer updated"
    }
    catch {
        Write-TestResult "Update customer" $false $_.Exception.Message
        return $false
    }
    
    return $true
}

function Test-PartsSearch {
    Write-Host "`n🔧 Testing Parts Search..." -ForegroundColor Yellow
    
    # Test parts search (should work even without data)
    try {
        $result = Invoke-ApiRequest -Method "GET" -Endpoint "/api/parts?search=pipe&limit=10"
        Write-TestResult "Parts search" $result.Success "Found $($result.Data.parts.Count) parts"
    }
    catch {
        Write-TestResult "Parts search" $false $_.Exception.Message
        return $false
    }
    
    # Test parts search with filters
    try {
        $result = Invoke-ApiRequest -Method "GET" -Endpoint "/api/parts?supplier=TestSupplier&category=TestCategory"
        Write-TestResult "Parts search with filters" $result.Success "Filtered search working"
    }
    catch {
        Write-TestResult "Parts search with filters" $false $_.Exception.Message
        return $false
    }
    
    return $true
}

function Test-Authorization {
    Write-Host "`n🔒 Testing Authorization..." -ForegroundColor Yellow
    
    # Test unauthorized access
    try {
        $originalToken = $script:AuthToken
        $script:AuthToken = ""
        
        $result = Invoke-ApiRequest -Method "GET" -Endpoint "/api/customers" -ExpectError
        
        if (-not $result.Success) {
            Write-TestResult "Unauthorized access blocked" $true "Access properly denied"
        } else {
            Write-TestResult "Unauthorized access blocked" $false "Should have been denied"
        }
        
        $script:AuthToken = $originalToken
    }
    catch {
        Write-TestResult "Authorization test" $false $_.Exception.Message
        return $false
    }
    
    # Test invalid token
    try {
        $originalToken = $script:AuthToken
        $script:AuthToken = "invalid_token"
        
        $result = Invoke-ApiRequest -Method "GET" -Endpoint "/api/customers" -ExpectError
        
        if (-not $result.Success) {
            Write-TestResult "Invalid token rejected" $true "Invalid token properly denied"
        } else {
            Write-TestResult "Invalid token rejected" $false "Should have been denied"
        }
        
        $script:AuthToken = $originalToken
    }
    catch {
        Write-TestResult "Invalid token test" $false $_.Exception.Message
        return $false
    }
    
    return $true
}

function Cleanup-TestData {
    Write-Host "`n🧹 Cleaning up test data..." -ForegroundColor Yellow
    
    # Delete test customer if created
    if ($script:TestCustomerId) {
        try {
            $result = Invoke-ApiRequest -Method "DELETE" -Endpoint "/api/customers/$script:TestCustomerId"
            Write-TestResult "Delete test customer" $result.Success "Test data cleaned up"
        }
        catch {
            Write-TestResult "Delete test customer" $false $_.Exception.Message
        }
    }
}

# Main execution
try {
    Write-Host "`n🚀 Starting API validation tests..." -ForegroundColor Cyan
    
    # Check if server is running
    $healthOk = Test-HealthEndpoint
    if (-not $healthOk) {
        Write-Host "`n❌ Server is not responding. Make sure it's running with 'npm run dev'" -ForegroundColor Red
        exit 1
    }
    
    # Run authentication tests
    $registrationOk = Test-UserRegistration
    $loginOk = Test-UserLogin
    
    if (-not $loginOk) {
        Write-Host "`n❌ Cannot proceed without authentication" -ForegroundColor Red
        exit 1
    }
    
    # Run API tests
    $customerOk = Test-CustomerManagement
    $partsOk = Test-PartsSearch
    $authOk = Test-Authorization
    
    # Cleanup
    Cleanup-TestData
    
    # Results summary
    Write-Host "`n📊 Test Results Summary:" -ForegroundColor Cyan
    Write-Host "========================" -ForegroundColor Cyan
    
    $allTests = @(
        @{ Name = "Health Check"; Result = $healthOk },
        @{ Name = "User Registration"; Result = $registrationOk },
        @{ Name = "User Login"; Result = $loginOk },
        @{ Name = "Customer Management"; Result = $customerOk },
        @{ Name = "Parts Search"; Result = $partsOk },
        @{ Name = "Authorization"; Result = $authOk }
    )
    
    $passedTests = ($allTests | Where-Object { $_.Result }).Count
    $totalTests = $allTests.Count
    
    foreach ($test in $allTests) {
        $status = if ($test.Result) { "✅" } else { "❌" }
        Write-Host "$status $($test.Name)"
    }
    
    Write-Host "`n🎯 Summary: $passedTests/$totalTests tests passed" -ForegroundColor $(if ($passedTests -eq $totalTests) { "Green" } else { "Yellow" })
    
    if ($passedTests -eq $totalTests) {
        Write-Host "🎉 All API endpoints are working correctly!" -ForegroundColor Green
        exit 0
    } else {
        Write-Host "⚠️  Some tests failed. Check the results above." -ForegroundColor Yellow
        exit 1
    }
}
catch {
    Write-Host "`n💥 Unexpected error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}