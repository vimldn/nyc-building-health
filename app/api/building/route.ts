import { NextRequest, NextResponse } from 'next/server'

const NYC_DATA_BASE = 'https://data.cityofnewyork.us/resource'

// Fetch with timeout
async function fetchWithTimeout(url: string, timeout = 10000) {
  const controller = new AbortController()
  const id = setTimeout(() => controller.abort(), timeout)
  
  try {
    const response = await fetch(url, { signal: controller.signal })
    clearTimeout(id)
    return response
  } catch (error) {
    clearTimeout(id)
    throw error
  }
}

// Safe fetch that returns empty array on error
async function safeFetch(url: string): Promise<any[]> {
  try {
    const res = await fetchWithTimeout(url)
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const bbl = searchParams.get('bbl')

  if (!bbl) {
    return NextResponse.json({ error: 'BBL is required' }, { status: 400 })
  }

  try {
    // Fetch all data in parallel
    const [
      plutoData,
      hpdViolations,
      hpdComplaints,
      hpdRegistration,
      dobViolations,
      dobComplaints,
      complaints311
    ] = await Promise.all([
      // PLUTO - Building info
      safeFetch(`${NYC_DATA_BASE}/64uk-42ks.json?bbl=${bbl}`),
      
      // HPD Violations
      safeFetch(`${NYC_DATA_BASE}/wvxf-dwi5.json?bbl=${bbl}&$order=inspectiondate DESC&$limit=100`),
      
      // HPD Complaints
      safeFetch(`${NYC_DATA_BASE}/uwyv-629c.json?bbl=${bbl}&$order=receiveddate DESC&$limit=50`),
      
      // HPD Registration (landlord info)
      safeFetch(`${NYC_DATA_BASE}/tesw-yqqr.json?bbl=${bbl}`),
      
      // DOB Violations
      safeFetch(`${NYC_DATA_BASE}/3h2n-5cm9.json?$where=bbl='${bbl}'&$order=issue_date DESC&$limit=50`),
      
      // DOB Complaints
      safeFetch(`${NYC_DATA_BASE}/eabe-havv.json?$where=bbl='${bbl}'&$order=date_entered DESC&$limit=50`),
      
      // 311 Service Requests (housing related)
      safeFetch(`${NYC_DATA_BASE}/erm2-nwe9.json?bbl=${bbl}&$where=agency='HPD' OR complaint_type LIKE '%HEAT%' OR complaint_type LIKE '%WATER%' OR complaint_type LIKE '%Rodent%'&$order=created_date DESC&$limit=50`)
    ])

    // Process building info
    const building = plutoData[0] || null

    // Count violations by class
    const openViolations = hpdViolations.filter((v: any) => v.violationstatus === 'Open')
    const classC = openViolations.filter((v: any) => v.class === 'C')
    const classB = openViolations.filter((v: any) => v.class === 'B')
    const classA = openViolations.filter((v: any) => v.class === 'A')

    // Get violation categories
    const violationCategories: Record<string, number> = {}
    openViolations.forEach((v: any) => {
      const desc = v.novdescription || 'Other'
      // Extract category from description
      let category = 'Other'
      if (desc.toLowerCase().includes('heat') || desc.toLowerCase().includes('hot water')) {
        category = 'Heat/Hot Water'
      } else if (desc.toLowerCase().includes('roach') || desc.toLowerCase().includes('mice') || desc.toLowerCase().includes('rat') || desc.toLowerCase().includes('pest') || desc.toLowerCase().includes('vermin')) {
        category = 'Pests'
      } else if (desc.toLowerCase().includes('lead') || desc.toLowerCase().includes('paint')) {
        category = 'Lead Paint'
      } else if (desc.toLowerCase().includes('mold') || desc.toLowerCase().includes('water damage')) {
        category = 'Mold/Water Damage'
      } else if (desc.toLowerCase().includes('fire') || desc.toLowerCase().includes('smoke') || desc.toLowerCase().includes('detector')) {
        category = 'Fire Safety'
      } else if (desc.toLowerCase().includes('window') || desc.toLowerCase().includes('door') || desc.toLowerCase().includes('lock')) {
        category = 'Security'
      } else if (desc.toLowerCase().includes('electric') || desc.toLowerCase().includes('outlet') || desc.toLowerCase().includes('wiring')) {
        category = 'Electrical'
      } else if (desc.toLowerCase().includes('plumb') || desc.toLowerCase().includes('leak') || desc.toLowerCase().includes('toilet') || desc.toLowerCase().includes('sink')) {
        category = 'Plumbing'
      }
      violationCategories[category] = (violationCategories[category] || 0) + 1
    })

    // Process landlord info
    const registration = hpdRegistration[0] || null
    const landlordName = registration?.ownername || registration?.corporationname || 'Unknown'

    // Calculate health score
    const units = building?.unitsres ? parseInt(building.unitsres) : 1
    
    let score = 100

    // Deduct for Class C (immediately hazardous) - 10 points each, max 40
    score -= Math.min(40, classC.length * 10)

    // Deduct for Class B (hazardous) - 3 points each, max 20
    score -= Math.min(20, classB.length * 3)

    // Deduct for Class A (non-hazardous) - 1 point each, max 10
    score -= Math.min(10, classA.length * 1)

    // Deduct for recent complaints - 2 points each, max 15
    const recentComplaints = hpdComplaints.filter((c: any) => {
      const date = new Date(c.receiveddate)
      const oneYearAgo = new Date()
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)
      return date > oneYearAgo
    })
    score -= Math.min(15, recentComplaints.length * 2)

    // Deduct for DOB violations - 3 points each, max 15
    score -= Math.min(15, dobViolations.length * 3)

    // Ensure score is between 0 and 100
    score = Math.max(0, Math.min(100, score))

    // Determine grade
    let grade = 'A'
    let gradeColor = 'green'
    if (score < 60) {
      grade = 'F'
      gradeColor = 'red'
    } else if (score < 70) {
      grade = 'D'
      gradeColor = 'orange'
    } else if (score < 80) {
      grade = 'C'
      gradeColor = 'yellow'
    } else if (score < 90) {
      grade = 'B'
      gradeColor = 'lightgreen'
    }

    // Build red flags
    const redFlags: string[] = []
    
    if (classC.length > 0) {
      redFlags.push(`${classC.length} immediately hazardous violation${classC.length > 1 ? 's' : ''} (Class C)`)
    }
    
    if (violationCategories['Heat/Hot Water'] > 0) {
      redFlags.push(`Heat/hot water issues reported`)
    }
    
    if (violationCategories['Pests'] > 0) {
      redFlags.push(`Pest/rodent problems found`)
    }
    
    if (violationCategories['Lead Paint'] > 0) {
      redFlags.push(`Lead paint violations`)
    }

    if (recentComplaints.length > 5) {
      redFlags.push(`High complaint volume (${recentComplaints.length} in past year)`)
    }

    // Format recent violations for display
    const recentViolations = openViolations.slice(0, 10).map((v: any) => ({
      id: v.violationid,
      date: v.inspectiondate,
      class: v.class,
      description: v.novdescription,
      status: v.currentstatus
    }))

    // Format recent complaints for display
    const formattedComplaints = hpdComplaints.slice(0, 10).map((c: any) => ({
      id: c.complaintid,
      date: c.receiveddate,
      type: c.majorcategory,
      status: c.status
    }))

    return NextResponse.json({
      building: building ? {
        address: building.address,
        borough: building.borough,
        zipcode: building.zipcode,
        yearBuilt: building.yearbuilt,
        units: building.unitsres,
        floors: building.numfloors,
        buildingClass: building.bldgclass,
        ownerName: building.ownername
      } : null,
      
      score: {
        value: Math.round(score),
        grade,
        gradeColor
      },
      
      redFlags,
      
      violations: {
        total: hpdViolations.length,
        open: openViolations.length,
        classC: classC.length,
        classB: classB.length,
        classA: classA.length,
        categories: violationCategories,
        recent: recentViolations
      },
      
      complaints: {
        total: hpdComplaints.length,
        recentYear: recentComplaints.length,
        recent: formattedComplaints
      },
      
      landlord: {
        name: landlordName,
        registrationId: registration?.registrationid
      },
      
      dob: {
        violations: dobViolations.length,
        complaints: dobComplaints.length
      }
    })

  } catch (error) {
    console.error('Building data error:', error)
    return NextResponse.json({ 
      error: 'Failed to fetch building data' 
    }, { status: 500 })
  }
}
