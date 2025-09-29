param(
    [string]$BaseUrl = 'http://127.0.0.1:8000'
)

Write-Host '--- Testing Quotes API ---' -ForegroundColor Cyan

function Invoke-JsonPost($Url, $BodyObj) {
    $json = $BodyObj | ConvertTo-Json -Depth 10
    try {
        return Invoke-RestMethod -Method Post -Uri $Url -Body $json -ContentType 'application/json'
    } catch {
        Write-Host "POST $Url failed: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.ErrorDetails.Message) { Write-Host $_.ErrorDetails.Message };
        return $null
    }
}

# 1. Create Quote
$createBody = @{ 
    customerName = 'Script Client';
    customerEmail = 'script.client@example.com';
    projectTitle = 'Script Generated Project';
    items = @(@{ description = 'Demo Item'; quantity = 3; unitPrice = 120 });
    laborHours = 4; laborRate = 45; materialsCost = 75; vatRate = 20; validityDays = 30
}

$quote = Invoke-JsonPost "$BaseUrl/api/quotes" $createBody
if (-not $quote) { Write-Host 'Quote creation failed' -ForegroundColor Red; exit 1 }
Write-Host "Created Quote ID: $($quote.id) Total: $($quote.total_amount)" -ForegroundColor Green

# 2. List Quotes
try {
    $quotes = Invoke-RestMethod -Uri "$BaseUrl/api/quotes" -Method Get
    Write-Host "Quotes count: $($quotes.Length)" -ForegroundColor Yellow
} catch { Write-Host 'Failed to list quotes' -ForegroundColor Red }

# 3. Send Quote
try {
    $sent = Invoke-RestMethod -Uri "$BaseUrl/api/quotes/$($quote.id)/send" -Method Post
    Write-Host "Sent Quote Status: $($sent.status)" -ForegroundColor Green
} catch { Write-Host 'Failed to send quote' -ForegroundColor Red }

# 4. Public View
try {
    $public = Invoke-RestMethod -Uri "$BaseUrl/api/quotes/public/$($quote.id)" -Method Get
    Write-Host "Public Quote Retrieved: $($public.id) Status: $($public.status)" -ForegroundColor Yellow
} catch { Write-Host 'Failed to retrieve public quote' -ForegroundColor Red }

Write-Host 'Quote API smoke test complete.' -ForegroundColor Cyan
