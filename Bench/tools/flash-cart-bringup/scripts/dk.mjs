// Digi-Key Product Information v4: product details for one part number.
// Usage: node dk.mjs <path to .env> <part number>
import fs from 'node:fs'

const [envPath, part] = process.argv.slice(2)
const env = Object.fromEntries(
  fs.readFileSync(envPath, 'utf8').split('\n').filter((l) => l.includes('=')).map((l) => {
    const i = l.indexOf('=')
    return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, '')]
  })
)

const tok = await fetch('https://api.digikey.com/v1/oauth2/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    client_id: env.DIGIKEY_CLIENT_ID,
    client_secret: env.DIGIKEY_SECRET,
    grant_type: 'client_credentials'
  })
})
if (!tok.ok) { console.log('token failed', tok.status, await tok.text()); process.exit(1) }
const { access_token } = await tok.json()

const r = await fetch(`https://api.digikey.com/products/v4/search/${encodeURIComponent(part)}/productdetails`, {
  headers: {
    Authorization: `Bearer ${access_token}`,
    'X-DIGIKEY-Client-Id': env.DIGIKEY_CLIENT_ID,
    'X-DIGIKEY-Locale-Site': 'US',
    'X-DIGIKEY-Locale-Language': 'en',
    'X-DIGIKEY-Locale-Currency': 'USD'
  }
})
const j = await r.json()
if (!r.ok) { console.log('lookup failed', r.status, JSON.stringify(j).slice(0, 500)); process.exit(1) }
const p = j.Product
console.log('MPN:', p.ManufacturerProductNumber, '|', p.Manufacturer?.Name)
console.log('Description:', p.Description?.ProductDescription, '|', p.Description?.DetailedDescription)
console.log('Status:', p.ProductStatus?.Status, '| In stock:', p.QuantityAvailable)
console.log('Datasheet:', p.DatasheetUrl)
for (const v of p.ProductVariations ?? []) console.log('DK#:', v.DigiKeyProductNumber, '|', v.PackageType?.Name, '| qty', v.QuantityAvailableforPackageType)
for (const a of p.Parameters ?? []) console.log(' ', a.ParameterText + ':', a.ValueText)
