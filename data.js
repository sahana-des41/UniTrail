const BMSCE_DATA = {
  blocks: {
    pj: {
      id: "pj",
      name: "PJ Block",
      description: "Pratap Jayaram Block - Main building for BMS College of Engineering. Houses the main library, auditoriums, and accounts section.",
      lifts: [
        { id: "pj-lift-1", name: "1st Lift", description: "Near the entrance" },
        { id: "pj-lift-2", name: "2nd Lift", description: "In front of Auditorium 2" }
      ],
      places: [
        {
          id: "pj-library",
          name: "Library",
          floor: "1st Floor",
          location: "Go to the 1st floor. Take the staircase adjacent to the 2nd lift (near the reference section). The library entrance is right there.",
          lift_hint: "1st lift (near the entrance) or 2nd lift",
          type: "facility"
        },
        {
          id: "pj-lib-computer",
          name: "Library Computer Section",
          floor: "1st Floor",
          location: "Enter the Library on the 1st floor. Take a left as soon as you enter, then go straight.",
          lift_hint: "Use library entrance routing",
          type: "facility"
        },
        {
          id: "pj-reference",
          name: "Reference Section",
          floor: "1st Floor",
          location: "Go to the 1st floor. Take a left after the first lift, go straight, and climb the staircase next to the Vice Principal's (VP) office.",
          lift_hint: "2nd lift (in front of Auditorium 2)",
          type: "facility"
        },
        {
          id: "pj-canteen",
          name: "Library Canteen",
          floor: "1st Floor",
          location: "Go to the 1st floor. Take the staircase adjacent to the 2nd lift. It is located right in front of the library entrance.",
          lift_hint: "2nd lift",
          type: "facility"
        },
        {
          id: "pj-auditoriums",
          name: "Auditorium 1 & Auditorium 2",
          floor: "Ground Floor",
          location: "From the main entrance lobby, walk straight through the entryway and look to your left.",
          lift_hint: "None required (Ground Floor)",
          type: "facility"
        },
        {
          id: "pj-accounts",
          name: "Account Section",
          floor: "Ground Floor",
          location: "Walk straight from the main entrance. Near the sofa waiting area, take a right, continue straight, and then take a left to reach the Accounts section.",
          lift_hint: "None required (Ground Floor)",
          type: "office"
        },
        {
          id: "pj-ladies-lounge",
          name: "Ladies Lounge",
          floor: "Ground Floor",
          location: "From the entryway on the ground floor, walk straight and take the left adjacent to Auditorium 2.",
          lift_hint: "None required (Ground Floor)",
          type: "facility"
        },
        {
          id: "pj-classroom-101",
          name: "1st Floor Classroom",
          floor: "1st Floor",
          location: "Go to the 1st floor via the main stairs. Walk past the offices down the corridor on your right.",
          lift_hint: "1st lift",
          type: "classroom"
        },
        {
          id: "pj-dean-accounts",
          name: "Dean and Accounts Section",
          floor: "Ground Floor",
          location: "Located on the ground floor, directly next to Lift 1 (near the main entrance).",
          lift_hint: "Next to 1st lift",
          type: "office"
        }
      ]
    },
    pg: {
      id: "pg",
      name: "PG Block",
      description: "Post Graduate Block - Houses advanced research centers, computing facilities, and administrative controller offices.",
      lifts: [
        { id: "pg-lift-1", name: "Main Lift", description: "Near the statue at the front entrance" },
        { id: "pg-lift-2", name: "2nd Lift", description: "Near the back entrance of PG Block" }
      ],
      places: [
        {
          id: "pg-computer-lab",
          name: "Computer Lab",
          floor: "4th Floor",
          location: "Go to the 4th floor. The lab is located near the main lift lobby.",
          lift_hint: "Main lift",
          type: "facility"
        },
        {
          id: "pg-robotics-lab",
          name: "Robotics Lab",
          floor: "4th Floor",
          location: "Go to the 4th floor. Located near the second lift lobby at the back side of the PG block.",
          lift_hint: "2nd lift",
          type: "facility"
        },
        {
          id: "pg-coe-office",
          name: "COE (Controller of Examinations) Office",
          floor: "4th Floor",
          location: "Located on the 4th floor of the PG Block. Follow the signage from the main lift.",
          lift_hint: "Main lift",
          type: "office"
        },
        {
          id: "pg-coffee-kuteera",
          name: "Coffee Kuteera",
          floor: "Ground Floor",
          location: "Located next to the PG Block.",
          lift_hint: "None (Outdoor)",
          type: "facility"
        }
      ]
    },
    mech: {
      id: "mech",
      name: "Mechanical Block",
      description: "Mechanical Engineering Block - Features research labs, design studios, and heavy workshop facilities.",
      lifts: [],
      places: [
        {
          id: "mech-3d-printing",
          name: "3D Printing Lab",
          floor: "Ground Floor",
          location: "Located on the ground floor. Walk straight when you enter the main door, the lab is near the washrooms.",
          lift_hint: "None (Ground Floor)",
          type: "facility"
        },
        {
          id: "mech-drone-lab",
          name: "Drone Lab",
          floor: "4th Floor",
          location: "Go up to the 4th floor. Turn left immediately after climbing the main staircase.",
          lift_hint: "Staircase access",
          type: "facility"
        },
        {
          id: "mech-caed-labs",
          name: "CAED Labs (Computer Aided Design)",
          floor: "2nd Floor",
          location: "Located on the 2nd floor, inside EVI Labs 1 complex.",
          lift_hint: "Staircase access",
          type: "facility"
        }
      ]
    },
    ground: {
      id: "ground",
      name: "Sports Ground",
      description: "The main outdoor athletic ground of the campus. Used for football, cricket nets, track events, and annual college festivals.",
      lifts: [],
      places: [
        {
          id: "ground-main",
          name: "Sports Ground",
          floor: "Ground Floor",
          location: "Go straight from PJ Block or walk straight from the 2nd Gate.",
          lift_hint: "Outdoor area",
          type: "facility"
        }
      ]
    },
    aps: {
      id: "aps",
      name: "APS Block",
      description: "Academic & Sciences Block - Primary location for fundamental sciences (Physics, Chemistry, Maths) and administration.",
      lifts: [
        { id: "aps-lift-1", name: "1st Lift", description: "Near the 1st gate entrance" },
        { id: "aps-lift-2", name: "2nd Lift", description: "Starts from the 1st floor" },
        { id: "aps-lift-3", name: "3rd Lift", description: "Near the 1st staircase" }
      ],
      places: [
        {
          id: "aps-dean-office",
          name: "Dean's Office",
          floor: "Ground Floor",
          location: "Located on the ground floor, near the first lift close to the entrance gate.",
          lift_hint: "1st lift",
          type: "office"
        },
        {
          id: "aps-chemistry",
          name: "Chemistry Department",
          floor: "1st Floor",
          location: "Go to the 1st floor. It is located adjacent to the 2nd lift.",
          lift_hint: "2nd lift",
          type: "classroom"
        },
        {
          id: "aps-physics",
          name: "Physics Department",
          floor: "3rd Floor",
          location: "Go to the 3rd floor. The department labs and offices are adjacent to the 2nd lift.",
          lift_hint: "2nd lift or 3rd lift",
          type: "classroom"
        },
        {
          id: "aps-math",
          name: "Mathematics Department",
          floor: "5th Floor",
          location: "Go to the 5th floor. The faculty cabins and classrooms are adjacent to the 2nd lift.",
          lift_hint: "2nd lift",
          type: "classroom"
        }
      ]
    },
    canteen: {
      id: "canteen",
      name: "Campus Canteen",
      description: "The primary dining facility on campus. Serving multi-cuisine south Indian, north Indian, and Chinese dishes, along with fresh juice and snacks.",
      lifts: [],
      places: [
        {
          id: "canteen-main",
          name: "Campus Canteen",
          floor: "Ground Floor",
          location: "Take a right from PJ Block or enter from the 2nd Gate, take a right, and keep walking along the road until you see Nandini Cafe.",
          lift_hint: "None (Ground Floor)",
          type: "facility"
        }
      ]
    },
  },
  
  // Roads routing system
  roadNodes: {
    // Block centers
    pj: { x: 265, y: 180, label: "PJ Block" },
    pg: { x: 570, y: 117, label: "PG Block" },
    mca: { x: 605, y: 275, label: "MCA Block" },
    mech: { x: 865, y: 107, label: "Mechanical Block" },
    law: { x: 867, y: 272, label: "BMS College of Law" },
    stadium: { x: 220, y: 387, label: "Indoor Stadium" },
    ground: { x: 525, y: 422, label: "Sports Ground" },
    aps: { x: 257, y: 602, label: "APS Block" },
    canteen: { x: 35, y: 230, label: "Campus Canteen" },

    // Gate entry/exits connected to blocks
    pj_gate: { x: 265, y: 305 },
    pg_gate: { x: 570, y: 205 },
    mca_gate: { x: 605, y: 355 },
    mech_gate: { x: 765, y: 107 },
    law_gate: { x: 765, y: 272 },
    stadium_gate: { x: 220, y: 460 },
    ground_gate: { x: 525, y: 335 },
    aps_gate: { x: 257, y: 535 },
    canteen_gate: { x: 90, y: 230 },

    // Road intersection points
    road_int_left: { x: 90, y: 535 },
    road_int_mid: { x: 735, y: 535 },
    road_int_top_right: { x: 735, y: 107 }
  },

  // Map routing connections (adjacency list)
  roadGraph: {
    // Blocks to gates
    pj: [{ to: "pj_gate", dist: 1, desc: "Step out of PJ Block main entrance." }],
    pg: [{ to: "pg_gate", dist: 1, desc: "Step out of PG Block main entrance." }],
    mca: [{ to: "mca_gate", dist: 1, desc: "Step out of MCA Block entrance." }],
    mech: [{ to: "mech_gate", dist: 1, desc: "Step out of Mechanical Block entrance." }],
    law: [{ to: "law_gate", dist: 1, desc: "Step out of Law College entrance." }],
    stadium: [{ to: "stadium_gate", dist: 1, desc: "Step out of Indoor Stadium entrance." }],
    ground: [{ to: "ground_gate", dist: 1, desc: "Exit the Sports Ground." }],
    aps: [{ to: "aps_gate", dist: 1, desc: "Step out of APS Block entrance." }],
    canteen: [{ to: "canteen_gate", dist: 1, desc: "Step out of Campus Canteen entrance." }],

    // Gates to road intersections / other gates
    pj_gate: [
      { to: "pj", dist: 1, desc: "Enter PJ Block main lobby." },
      { to: "canteen_gate", dist: 10, desc: "Take a right from PJ Block (or if entering from the 2nd Gate, take a right) and keep walking along Canteen Road until you see Nandini Cafe." },
      { to: "stadium_gate", dist: 8, desc: "Walk south past the plaza towards the Indoor Stadium." },
      { to: "ground_gate", dist: 12, desc: "Go straight from PJ Block (or if entering from the 2nd Gate, walk straight) to reach the Sports Ground." }
    ],
    pg_gate: [
      { to: "pg", dist: 1, desc: "Enter PG Block front lobby." },
      { to: "pj_gate", dist: 15, desc: "Walk west past the plaza to reach the PJ Block entrance." },
      { to: "ground_gate", dist: 10, desc: "Walk south down the pathway along the sports field." },
      { to: "road_int_top_right", dist: 12, desc: "Walk east along the road towards BMS Inn." }
    ],
    mca_gate: [
      { to: "mca", dist: 1, desc: "Enter MCA Block." },
      { to: "ground_gate", dist: 8, desc: "Walk west along the sports ground boundary." },
      { to: "road_int_mid", dist: 12, desc: "Walk south towards the horizontal Canteen Road." },
      { to: "road_int_top_right", dist: 15, desc: "Walk north towards the PG Block pathway." }
    ],
    mech_gate: [
      { to: "mech", dist: 1, desc: "Enter Mechanical Block." },
      { to: "road_int_top_right", dist: 8, desc: "Walk west to the BMS Inn road intersection." }
    ],
    law_gate: [
      { to: "law", dist: 1, desc: "Enter BMS College of Law." },
      { to: "road_int_top_right", dist: 8, desc: "Walk north along the BMS Inn road." },
      { to: "road_int_mid", dist: 15, desc: "Walk south down the BMS Inn road." }
    ],
    stadium_gate: [
      { to: "stadium", dist: 1, desc: "Enter Indoor Stadium & Placement Office." },
      { to: "pj_gate", dist: 8, desc: "Walk north along the plaza to the PJ Block entrance." },
      { to: "road_int_left", dist: 8, desc: "Walk south-west towards BMS Canteen Road." }
    ],
    ground_gate: [
      { to: "ground", dist: 1, desc: "Enter the Sports Ground." },
      { to: "pj_gate", dist: 12, desc: "Walk straight back towards the PJ Block (or towards the 2nd Gate)." },
      { to: "pg_gate", dist: 10, desc: "Walk north along the PG Block pathway." },
      { to: "mca_gate", dist: 8, desc: "Walk east towards the MCA Block entrance." }
    ],
    aps_gate: [
      { to: "aps", dist: 1, desc: "Enter APS Block main lobby." },
      { to: "road_int_left", dist: 10, desc: "Walk north-west and cross the BMS Canteen Road." },
      { to: "road_int_mid", dist: 20, desc: "Walk east along BMS Canteen Road." }
    ],
    canteen_gate: [
      { to: "canteen", dist: 1, desc: "Enter the Campus Canteen." },
      { to: "pj_gate", dist: 10, desc: "Walk back along Canteen Road towards the PJ Block entrance (or exit via the 2nd Gate)." },
      { to: "road_int_left", dist: 15, desc: "Walk south along the BMS Canteen Road." }
    ],

    // Intersections to gates/intersections
    road_int_left: [
      { to: "canteen_gate", dist: 15, desc: "Walk north along the vertical BMS Canteen Road." },
      { to: "stadium_gate", dist: 8, desc: "Walk north-east towards the Indoor Stadium entrance." },
      { to: "aps_gate", dist: 10, desc: "Walk south-east to cross the road into APS Block." },
      { to: "road_int_mid", dist: 30, desc: "Walk east along the horizontal BMS Canteen Road." }
    ],
    road_int_mid: [
      { to: "aps_gate", dist: 20, desc: "Walk west along the horizontal BMS Canteen Road to the APS Block entrance." },
      { to: "mca_gate", dist: 12, desc: "Walk north along the pathway past the Sports Ground." },
      { to: "law_gate", dist: 15, desc: "Cross the road and enter the BMS Inn road, walking towards Law College." },
      { to: "road_int_left", dist: 30, desc: "Walk west down the BMS Canteen Road." },
      { to: "road_int_top_right", dist: 25, desc: "Walk north along the BMS Inn road pathway." }
    ],
    road_int_top_right: [
      { to: "pg_gate", dist: 12, desc: "Walk west along the pathway to PG Block entrance." },
      { to: "mca_gate", dist: 15, desc: "Walk south-west towards the MCA Block entrance." },
      { to: "mech_gate", dist: 8, desc: "Walk east into the Mechanical Block entrance." },
      { to: "law_gate", dist: 8, desc: "Walk south along the BMS Inn road to Law College entrance." },
      { to: "road_int_mid", dist: 25, desc: "Walk south along the vertical BMS Inn road." }
    ]
  }
};
