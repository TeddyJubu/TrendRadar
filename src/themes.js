export const themes = [
 {id:"ai-power",name:"AI power infrastructure",category:"Infrastructure",icon:"⚡",description:"AI data centers need electricity, power grids and cooling to operate. This theme explores the businesses building that infrastructure.",watch:"Grid equipment · power generation · cooling",exampleRisk:"Efficiency improvements or delayed data center builds.",query:"AI data center power demand electricity grid investment official report contracts",hosts:["eia.gov","energy.gov","iea.org","pjm.com","ferc.gov"],source:"https://www.eia.gov/todayinenergy/detail.php?id=67704",sourceTitle:"EIA: Data center server energy use",sourceDate:"2026-05-19",fact:"EIA scenarios project server consumption reaching 446–818 billion kWh in 2050. This is a long-term scenario, not a near-term market forecast."},
 {id:"robotics",name:"Industrial robotics",category:"Automation",icon:"◎",description:"Factories use robots and automation to produce goods faster and more efficiently.",watch:"Robotics integrators · machine vision · actuators",exampleRisk:"Factories could delay equipment spending, or demand for manufactured goods could slow.",query:"industrial robot installation automation investment official report IFR",hosts:["ifr.org"],source:"https://ifr.org/worldrobotics/report-2026",sourceTitle:"IFR: World Robotics 2026",sourceDate:"2026-09-24",fact:"IFR reports 603,000 industrial robot installations in 2025, an 11% annual increase. Regional demand varies significantly."},
 {id:"semis",name:"Semiconductor supply chains",category:"Technology",icon:"▦",description:"Modern chips depend on specialized factories, equipment and packaging. Explore the supply chain behind them.",watch:"Manufacturing · packaging · equipment",exampleRisk:"Funding may be delayed, factories may produce more chips than needed, or export restrictions may limit sales.",query:"semiconductor manufacturing investment advanced packaging official awards report",hosts:["nist.gov","commerce.gov"],source:"https://www.nist.gov/news-events/news/2026/10/department-commerce-announces-letters-intent-4-companies-389-million-rd",sourceTitle:"NIST: CHIPS R&D letters of intent",sourceDate:"2026-10-22",fact:"The Commerce Department signed four letters of intent for up to $389 million in CHIPS R&D awards for energy semiconductor supply chains. These are intentions, not disbursed funding."},
 {id:"cyber",name:"Cyber resilience",category:"Technology",icon:"◇",description:"Businesses and governments need tools to protect their systems, identities and data from cyberattacks.",watch:"Identity · cloud security · defense",exampleRisk:"Customers could cut security budgets, combine tools, or switch to cheaper competitors.",query:"cybersecurity resilience strategy infrastructure official CISA report",hosts:["cisa.gov"],source:"https://www.cisa.gov/news-events/news/cisa-unveils-new-strategy-strengthen-national-cyber-defense-and-critical-infrastructure-security",sourceTitle:"CISA: National cyber defense strategy",sourceDate:"2026-10-26",fact:"CISA outlined a strategy for cyber defense, critical infrastructure security and national resilience. It is a policy signal, not a revenue estimate."},
 {id:"nuclear",name:"Nuclear energy buildout",category:"Energy",icon:"◉",description:"Explore the power plants, fuel and engineering needed to expand nuclear electricity generation.",watch:"Fuel cycle · generation · engineering",exampleRisk:"Construction delays, financing costs and regulation.",query:"nuclear energy capacity construction investment outlook official energy agency",hosts:["iea.org","eia.gov","energy.gov"],source:"https://www.iea.org/reports/electricity-2026/supply",sourceTitle:"IEA: Electricity 2026 supply outlook",sourceDate:"",fact:"IEA forecasts nuclear generation continuing to expand and reach new highs in its 2026–2030 outlook. This is a scenario, not a market return prediction."}
];
export const initialEvidence=themes.map(t=>({themeId:t.id,url:t.source,title:t.sourceTitle,publishedAt:t.sourceDate||null,observedAt:"2026-12-24T18:53:00Z",summary:t.fact,sourceStatus:"verified",provider:"Context.dev"}));

// Independently reviewed, dated evidence for the first exploratory forecast.
initialEvidence.push(...[
  {
    "themeId": "ai-power",
    "url": "https://insidelines.pjm.com/pjm-capacity-auction-underscores-urgent-need-for-new-electricity-supply/",
    "title": "PJM: Capacity auction reveals a widening supply shortfall",
    "publishedAt": "2026-12-22",
    "observedAt": "2026-12-24T19:16:14.533851Z",
    "summary": "PJM reports a 16,313 MW shortfall against the 2029/30 reliability requirement; rising load, largely from data center development, and other supply factors contributed. PJM still expects adequate supply in normal conditions.",
    "sourceStatus": "verified",
    "provider": "Context.dev · primary source reviewed"
  },
  {
    "themeId": "ai-power",
    "url": "https://www.eia.gov/outlooks/steo/archives/dec26.pdf",
    "title": "EIA: December short-term energy outlook",
    "publishedAt": "2026-12-08",
    "observedAt": "2026-12-24T19:16:14.533851Z",
    "summary": "The short-term outlook charts forecast positive annual changes in U.S. electricity consumption in 2026 and 2027. This is broad electricity demand, not a data-center-only estimate.",
    "sourceStatus": "verified",
    "provider": "Context.dev · primary source reviewed"
  },
  {
    "themeId": "ai-power",
    "url": "https://www.ferc.gov/sites/default/files/2026-11/27_Winter%20Energy%20Market%20and%20Electric%20Reliability%20Assessment_1118_1930.pdf",
    "title": "FERC: Winter electricity reliability assessment",
    "publishedAt": "2026-11-19",
    "observedAt": "2026-12-24T19:16:14.533851Z",
    "summary": "FERC staff report that new generating resources and transmission expansion are expected to address rising demand. Normal operating conditions are expected to be adequate, but extreme weather can constrain supply in affected regions.",
    "sourceStatus": "verified",
    "provider": "Context.dev · primary source reviewed"
  }
]);
