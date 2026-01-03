import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const address = searchParams.get('address')

  if (!address) {
    return NextResponse.json({ error: 'Address is required' }, { status: 400 })
  }

  try {
    // Parse the address to extract components
    const parts = address.split(',').map(p => p.trim())
    
    // Try to find borough
    const boroughMap: Record<string, string> = {
      'manhattan': 'MANHATTAN',
      'brooklyn': 'BROOKLYN', 
      'bronx': 'BRONX',
      'queens': 'QUEENS',
      'staten island': 'STATEN ISLAND',
      'new york': 'MANHATTAN',
      'ny': 'MANHATTAN',
    }

    let borough = ''
    let streetAddress = parts[0]

    if (parts.length > 1) {
      const lastPart = parts[parts.length - 1].toLowerCase()
      for (const [key, value] of Object.entries(boroughMap)) {
        if (lastPart.includes(key)) {
          borough = value
          break
        }
      }
    }

    // Search PLUTO for the address
    // First, try to extract house number and street
    const match = streetAddress.match(/^(\d+[-\d]*)\s+(.+)$/i)
    
    if (!match) {
      return NextResponse.json({ 
        error: 'Could not parse address. Try format: "123 Main Street, Brooklyn"' 
      }, { status: 400 })
    }

    const houseNumber = match[1]
    const street = match[2].toUpperCase()

    // Query PLUTO dataset
    let plutoUrl = `https://data.cityofnewyork.us/resource/64uk-42ks.json?$where=`
    
    // Build search query
    const conditions = [`upper(address) LIKE '%${street}%'`]
    if (borough) {
      conditions.push(`upper(borough) = '${borough}'`)
    }
    
    plutoUrl += encodeURIComponent(conditions.join(' AND '))
    plutoUrl += '&$limit=10'

    const plutoRes = await fetch(plutoUrl)
    const plutoData = await plutoRes.json()

    if (plutoData.length === 0) {
      // Try a simpler search
      const simpleUrl = `https://data.cityofnewyork.us/resource/64uk-42ks.json?$q=${encodeURIComponent(streetAddress)}&$limit=10`
      const simpleRes = await fetch(simpleUrl)
      const simpleData = await simpleRes.json()

      if (simpleData.length === 0) {
        return NextResponse.json({ 
          error: 'Address not found. Make sure it\'s a valid NYC address.' 
        }, { status: 404 })
      }

      // Return first match
      return NextResponse.json({
        bbl: simpleData[0].bbl,
        address: simpleData[0].address,
        borough: simpleData[0].borough
      })
    }

    // Find best match based on house number
    let bestMatch = plutoData[0]
    for (const lot of plutoData) {
      if (lot.address && lot.address.startsWith(houseNumber)) {
        bestMatch = lot
        break
      }
    }

    return NextResponse.json({
      bbl: bestMatch.bbl,
      address: bestMatch.address,
      borough: bestMatch.borough
    })

  } catch (error) {
    console.error('Lookup error:', error)
    return NextResponse.json({ 
      error: 'Failed to look up address. Please try again.' 
    }, { status: 500 })
  }
}
