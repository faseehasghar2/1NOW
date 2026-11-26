/* Organization settings. Values below were taken from RFWO's public site (rfwo.org).
   Change them here; nothing else in the app hard-codes them. */
window.RFWO_CONFIG = {
  orgName: "Raah-e-Falah Welfare Organization",
  shortName: "RFWO",
  currency: "PKR",
  // Demo builds show a placeholder payment account and disable receipt links to RFWO's real WhatsApp and email.
  demo: false,
  whatsappNumber: "923281339476",          // digits only, for wa.me links
  email: "raahefalahwelfareorg@gmail.com",
  payment: {
    method: "Easypaisa",
    number: "03004475006",
    holder: "Hoor Khubaib",
    holderRole: "Co-Founder & Program and Finance Lead",
    note: "Direct transfer. There is no online payment on this site."
  },
  // Completed initiatives, reported on rfwo.org. These are real, reported figures.
  completed: [
    { id: "menstrual-health-aghosh", when: "Oct 2025", type: "Educational Sessions", title: "Menstrual Health & Hygiene Awareness Session", place: "Aghosh Orphan Care Home, Lahore", stats: [["Girls educated", "40"], ["Sanitary pad packets", "30+"]], sponsor: "Butterfly" },
    { id: "meal-distribution-esrah", when: "Sept 2025", type: "Community Welfare", title: "Meal Distribution Drive, ESRAH Orphanage", place: "ESRAH Orphanage, Lahore", stats: [["Meal boxes", "60"], ["People reached", "55"]], sponsor: "Wisdom Hope Foundation" },
    { id: "pizza-aman", when: "Aug 2025", type: "Food Drives", title: "Pizza Distribution Drive", place: "Aman Little Angels Orphanage, Wapda Town, Lahore", stats: [["People served", "36"], ["Pizzas arranged", "3"]] },
    { id: "water-dubai-chowk", when: "Aug 2025", type: "Water Distribution", title: "Community Water Drive", place: "Dubai Chowk, Lahore", stats: [["Water bottles", "96"]] },
    { id: "khursheed", when: "Jul 2025", type: "Support Visits", title: "Old Age Home Visit", place: "Khursheed Old Age Home, Lahore", stats: [["Residents supported", "35"]] },
    { id: "waduha", when: "Jul 2025", type: "Food Drives", title: "Meal Distribution Drive, Waduha Care Home", place: "Waduha Care Home, Lahore", stats: [["People served", "40"], ["Meal boxes", "43"], ["Juice packs", "48"]] },
    { id: "ghauri", when: "Jun 2025", type: "Educational Sessions", title: "Menstrual Hygiene & Health Awareness Session", place: "Ghauri Orphan Center, Lahore", stats: [["Girls educated", "40+"], ["Hygiene kits", "36"]] }
  ],
  impact: [
    ["7", "Humanitarian initiatives completed"],
    ["80+", "Girls educated on menstrual health"],
    ["103", "Meal boxes sponsored"],
    ["96", "Water bottles distributed"],
    ["36", "Hygiene kits distributed"],
    ["35", "Elderly residents supported"],
    ["PKR 50,000+", "Invested in humanitarian projects"]
  ],
  categories: ["Food Drives", "Water Distribution", "Educational Sessions", "Awareness Programs", "Support Visits", "Community Welfare", "Disaster Relief"]
};
