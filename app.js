// ==========================================================================
// UniTrail Campus Wayfinder - Logic & Routing Engine
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
  // --- Service Worker Registration ---
  if ("serviceWorker" in navigator) {
    const registerSW = () => {
      navigator.serviceWorker
        .register("./sw.js")
        .then((reg) => console.log("[Service Worker] Registered successfully:", reg.scope))
        .catch((err) => console.error("[Service Worker] Registration failed:", err));
    };

    if (document.readyState === "complete") {
      registerSW();
    } else {
      window.addEventListener("load", registerSW);
    }

    // Automatically reload when a new service worker takes control
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      window.location.reload();
    });
  }

  // --- State Initialization ---
  let currentFilter = "all";
  let activeRoute = null;
  
  // Hours list for the simulated school day (9 AM - 6 PM)
  const HOURS = [
    { label: "9:00 AM", value: 9 },
    { label: "10:00 AM", value: 10 },
    { label: "11:00 AM", value: 11 },
    { label: "12:00 PM", value: 12 },
    { label: "1:00 PM", value: 13 },
    { label: "2:00 PM", value: 14 },
    { label: "3:00 PM", value: 15 },
    { label: "4:00 PM", value: 16 },
    { label: "5:00 PM", value: 17 }
  ];

  // Coordinates for the blocks on the SVG map (centers for highlighting)
  const BLOCK_COORDS = {
    pj: { x: 265, y: 180 },
    pg: { x: 570, y: 117 },
    mca: { x: 605, y: 275 },
    mech: { x: 865, y: 107 },
    law: { x: 867, y: 272 },
    stadium: { x: 220, y: 387 },
    ground: { x: 525, y: 422 },
    aps: { x: 260, y: 600 },
    canteen: { x: 35, y: 230 }
  };

  // Memory fallback cache in case localStorage is disabled (e.g. private mode or restricted iframe)
  const memoryCache = {};

  // Clear existing schedule caches once on start to reset all rooms to unoccupied
  try {
    if (typeof localStorage !== "undefined" && localStorage !== null) {
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith("bmsce_schedule_")) {
          localStorage.removeItem(key);
        }
      });
    }
  } catch (e) {
    console.warn("Could not clear localStorage schedule caches", e);
  }

  // Get or initialize room schedules from localStorage to allow persistence
  function getRoomScheduleState(roomId) {
    const storageKey = `bmsce_schedule_${roomId}`;
    let savedState = null;
    try {
      if (typeof localStorage !== "undefined" && localStorage !== null) {
        savedState = localStorage.getItem(storageKey);
      }
    } catch (e) {
      console.warn("localStorage access blocked. Using in-memory store.", e);
      savedState = memoryCache[storageKey];
    }
    
    if (savedState) {
      try {
        return typeof savedState === "string" ? JSON.parse(savedState) : savedState;
      } catch (err) {
        console.error("Failed to parse saved state", err);
      }
    }

    // Default to unoccupied (false) for all hours
    const schedule = {};
    HOURS.forEach((hour) => {
      schedule[hour.value] = false; // All slots unoccupied
    });

    try {
      if (typeof localStorage !== "undefined" && localStorage !== null) {
        localStorage.setItem(storageKey, JSON.stringify(schedule));
      }
    } catch (e) {
      memoryCache[storageKey] = schedule;
    }
    return schedule;
  }

  // Save room schedule state to localStorage or memory cache
  function saveRoomScheduleState(roomId, schedule) {
    const storageKey = `bmsce_schedule_${roomId}`;
    try {
      if (typeof localStorage !== "undefined" && localStorage !== null) {
        localStorage.setItem(storageKey, JSON.stringify(schedule));
      }
    } catch (e) {
      memoryCache[storageKey] = schedule;
    }
  }

  // Get active schedule slot based on current time (simulated or real)
  function getRoomCurrentStatus(roomId) {
    const schedule = getRoomScheduleState(roomId);
    
    // Simulate school hours. If current hour is outside 9-18, default to 10 AM.
    const now = new Date();
    let currentHour = now.getHours();
    
    if (currentHour < 9 || currentHour >= 18) {
      currentHour = 10; // Default test hour (10:00 AM)
    }

    const isOccupied = schedule[currentHour] || false;
    return {
      isOccupied,
      currentHour,
      timeLabel: HOURS.find(h => h.value === currentHour)?.label || "10:00 AM"
    };
  }

  // Flatten places list for easy search/dropdown indexing
  const allPlaces = [];
  Object.keys(BMSCE_DATA.blocks).forEach(blockKey => {
    const block = BMSCE_DATA.blocks[blockKey];
    block.places.forEach(place => {
      allPlaces.push({
        ...place,
        blockId: blockKey,
        blockName: block.name
      });
    });
  });

  // --- DOM Elements ---
  const directoryGrid = document.getElementById("directory-grid");
  const blockTabs = document.getElementById("block-tabs");
  const searchInput = document.getElementById("search-input");
  const clearSearchBtn = document.getElementById("clear-search");
  const searchSuggestions = document.getElementById("search-suggestions");
  
  const startSelect = document.getElementById("start-select");
  const endSelect = document.getElementById("end-select");
  const swapBtn = document.getElementById("swap-locations");
  const findRouteBtn = document.getElementById("find-route-btn");
  const resetRouteBtn = document.getElementById("reset-route-btn");
  const directionsResult = document.getElementById("directions-result");
  const routeBadgeText = document.getElementById("route-badge-text");
  const routeTimeText = document.getElementById("route-time-text");
  const stepsList = document.getElementById("steps-list");
  
  const svgMap = document.getElementById("campus-svg");
  const activeRoutePath = document.getElementById("active-route");
  
  // Modal Elements
  const roomModal = document.getElementById("room-modal");
  const closeModalBtn = document.getElementById("close-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalTitle = document.getElementById("modal-title");
  const modalBlockBadge = document.getElementById("modal-block-badge");
  const modalFloorInfo = document.getElementById("modal-floor-info");
  const modalLocationText = document.getElementById("modal-location-text");
  const modalLiftContainer = document.getElementById("modal-lift-container");
  const modalLiftText = document.getElementById("modal-lift-text");
  const modalStatusCard = document.getElementById("modal-status-card");
  const modalStatusDot = document.getElementById("modal-status-dot");
  const modalStatusLabel = document.getElementById("modal-status-label");
  const modalStatusDesc = document.getElementById("modal-status-desc");
  const availabilityToggle = document.getElementById("availability-toggle");
  const modalTimeline = document.getElementById("modal-timeline");
  const modalDirectionsBtn = document.getElementById("modal-directions-btn");

  let activeModalRoomId = null;

  // --- Populators & Renderers ---

  // Populate Dropdowns
  function populateDropdowns() {
    // Sort all places alphabetically for clean dropdown layout
    const sortedPlaces = [...allPlaces].sort((a, b) => a.name.localeCompare(b.name));
    
    // Create option groups for each block
    const blocksList = Object.keys(BMSCE_DATA.blocks).map(key => BMSCE_DATA.blocks[key]);
    
    [startSelect, endSelect].forEach(select => {
      // Clear except default
      select.innerHTML = `<option value="" disabled selected>${select.id === 'start-select' ? 'Select start location...' : 'Select destination...'}</option>`;
      
      blocksList.forEach(block => {
        const optgroup = document.createElement("optgroup");
        optgroup.label = block.name;
        
        const blockPlaces = sortedPlaces.filter(p => p.blockId === block.id);
        blockPlaces.forEach(place => {
          const option = document.createElement("option");
          option.value = place.id;
          option.textContent = `${place.name} (${place.floor})`;
          optgroup.appendChild(option);
        });
        
        select.appendChild(optgroup);
      });
    });
  }

  // Render Directory
  function renderDirectory() {
    directoryGrid.innerHTML = "";
    
    let filteredPlaces = allPlaces;
    if (currentFilter !== "all") {
      filteredPlaces = allPlaces.filter(p => p.blockId === currentFilter);
    }
    
    if (filteredPlaces.length === 0) {
      directoryGrid.innerHTML = `<div class="no-results">No places found in this section.</div>`;
      return;
    }

    filteredPlaces.forEach(place => {
      const statusInfo = getRoomCurrentStatus(place.id);
      
      const card = document.createElement("div");
      card.className = "room-card";
      card.setAttribute("data-id", place.id);
      
      card.innerHTML = `
        <div class="room-info">
          <div class="room-name-wrapper">
            <span class="room-name">${place.name}</span>
          </div>
          <span class="room-floor">${place.floor}</span>
        </div>
        <div class="room-meta">
          <span class="block-tag ${place.blockId}">${BMSCE_DATA.blocks[place.blockId].name.split(" ")[0]}</span>
          <span class="status-pill ${statusInfo.isOccupied ? 'occupied' : 'available'}">
            ${statusInfo.isOccupied ? 'Occupied' : 'Free'}
          </span>
        </div>
      `;
      
      card.addEventListener("click", () => {
        openRoomModal(place.id);
      });
      
      directoryGrid.appendChild(card);
    });
  }

  // Highlight block on Map SVG
  function updateMapHighlights(activeBlockId = null, focusStartBlock = null, focusEndBlock = null) {
    // Reset all block states
    document.querySelectorAll(".block-node").forEach(node => {
      node.classList.remove("active", "focused");
    });

    if (focusStartBlock && focusEndBlock) {
      // During routing, focus both blocks with destination styling
      const startNode = document.getElementById(`node-${focusStartBlock}`);
      const endNode = document.getElementById(`node-${focusEndBlock}`);
      if (startNode) startNode.classList.add("focused");
      if (endNode) endNode.classList.add("focused");
    } else if (activeBlockId && activeBlockId !== "all") {
      // During block browsing, highlight that specific block
      const activeNode = document.getElementById(`node-${activeBlockId}`);
      if (activeNode) activeNode.classList.add("active");
    }
  }

  // --- Event Listeners: Tabs & Map ---
  
  // Tab headers click handler
  blockTabs.addEventListener("click", (e) => {
    if (e.target.classList.contains("tab-btn")) {
      document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
      e.target.classList.add("active");
      
      currentFilter = e.target.getAttribute("data-block");
      renderDirectory();
      updateMapHighlights(currentFilter);
    }
  });

  // SVG Block click handler
  document.querySelectorAll(".block-node").forEach(node => {
    node.addEventListener("click", () => {
      const blockId = node.getAttribute("data-block");
      
      // Update Tab Header UI
      document.querySelectorAll(".tab-btn").forEach(btn => {
        if (btn.getAttribute("data-block") === blockId) {
          btn.classList.add("active");
        } else {
          btn.classList.remove("active");
        }
      });

      // Filter and highlight
      currentFilter = blockId;
      renderDirectory();
      updateMapHighlights(blockId);
      
      // Scroll Directory into view for mobile users
      directoryGrid.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  // --- Event Listeners: Search ---

  // Perform filtering/suggestions on typing
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase().trim();
    
    if (query === "") {
      clearSearchBtn.style.display = "none";
      searchSuggestions.style.display = "none";
      renderDirectory();
      return;
    }
    
    clearSearchBtn.style.display = "flex";
    
    // Filter places matching query
    const matches = allPlaces.filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.location.toLowerCase().includes(query) ||
      p.floor.toLowerCase().includes(query) ||
      BMSCE_DATA.blocks[p.blockId].name.toLowerCase().includes(query)
    );

    // Show suggestions
    showSuggestions(matches, query);
    
    // Also filter directory grid in real time
    filterDirectoryGrid(matches);
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    clearSearchBtn.style.display = "none";
    searchSuggestions.style.display = "none";
    renderDirectory();
    searchInput.focus();
  });

  function filterDirectoryGrid(matches) {
    directoryGrid.innerHTML = "";
    if (matches.length === 0) {
      directoryGrid.innerHTML = `<div class="no-results">No places match your search.</div>`;
      return;
    }

    matches.forEach(place => {
      const statusInfo = getRoomCurrentStatus(place.id);
      const card = document.createElement("div");
      card.className = "room-card";
      card.innerHTML = `
        <div class="room-info">
          <div class="room-name-wrapper">
            <span class="room-name">${place.name}</span>
          </div>
          <span class="room-floor">${place.floor}</span>
        </div>
        <div class="room-meta">
          <span class="block-tag ${place.blockId}">${BMSCE_DATA.blocks[place.blockId].name.split(" ")[0]}</span>
          <span class="status-pill ${statusInfo.isOccupied ? 'occupied' : 'available'}">
            ${statusInfo.isOccupied ? 'Occupied' : 'Free'}
          </span>
        </div>
      `;
      card.addEventListener("click", () => {
        openRoomModal(place.id);
      });
      directoryGrid.appendChild(card);
    });
  }

  function showSuggestions(matches, query) {
    searchSuggestions.innerHTML = "";
    
    if (matches.length === 0) {
      searchSuggestions.style.display = "none";
      return;
    }

    searchSuggestions.style.display = "block";
    
    // Limit to 5 suggestions
    matches.slice(0, 5).forEach(place => {
      const item = document.createElement("div");
      item.className = "suggestion-item";
      
      // Highlight matching characters
      const regex = new RegExp(`(${query})`, "gi");
      const highlightedName = place.name.replace(regex, "<strong>$1</strong>");
      
      item.innerHTML = `
        <div class="suggestion-info">
          <span class="suggestion-name">${highlightedName}</span>
          <span class="suggestion-meta">${BMSCE_DATA.blocks[place.blockId].name} • ${place.floor}</span>
        </div>
        <span class="suggestion-badge block-tag ${place.blockId}">${place.blockId}</span>
      `;
      
      item.addEventListener("click", () => {
        openRoomModal(place.id);
        searchSuggestions.style.display = "none";
        searchInput.value = place.name;
      });
      
      searchSuggestions.appendChild(item);
    });
  }

  // Close suggestions on clicking outside
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-card")) {
      searchSuggestions.style.display = "none";
    }
  });

  // --- Routing & Directions Logic ---

  // Swap Start/End dropdowns
  swapBtn.addEventListener("click", () => {
    const temp = startSelect.value;
    startSelect.value = endSelect.value;
    endSelect.value = temp;
  });

  // Reset Routing state
  resetRouteBtn.addEventListener("click", () => {
    startSelect.value = "";
    endSelect.value = "";
    directionsResult.style.display = "none";
    resetRouteBtn.style.display = "none";
    findRouteBtn.textContent = "Find Route";
    
    // Hide active route on map
    activeRoutePath.style.display = "none";
    activeRoutePath.setAttribute("d", "");
    
    updateMapHighlights(currentFilter);
  });

  // Main Route Calculation
  findRouteBtn.addEventListener("click", () => {
    const startId = startSelect.value;
    const endId = endSelect.value;
    
    if (!startId || !endId) {
      alert("Please select both a starting point and a destination.");
      return;
    }
    
    if (startId === endId) {
      alert("Starting location and destination are the same!");
      return;
    }
    
    calculateRoute(startId, endId);
  });

  // Shortest path finder using Dijkstra's algorithm for campus roadways
  function findShortestPath(startNode, endNode) {
    const graph = BMSCE_DATA.roadGraph;
    const distances = {};
    const previous = {};
    const stepDescriptions = {};
    const queue = [];
    
    // Initialize graph nodes
    Object.keys(graph).forEach(node => {
      distances[node] = Infinity;
      previous[node] = null;
      queue.push(node);
    });
    
    distances[startNode] = 0;
    
    while (queue.length > 0) {
      // Find node with minimum distance
      queue.sort((a, b) => distances[a] - distances[b]);
      const current = queue.shift();
      
      if (current === endNode) break;
      if (distances[current] === Infinity) break;
      
      const neighbors = graph[current] || [];
      neighbors.forEach(neighbor => {
        const alt = distances[current] + neighbor.dist;
        if (alt < distances[neighbor.to]) {
          distances[neighbor.to] = alt;
          previous[neighbor.to] = current;
          stepDescriptions[`${current}->${neighbor.to}`] = neighbor.desc;
        }
      });
    }
    
    // Reconstruct path
    const path = [];
    let curr = endNode;
    while (curr !== null) {
      path.unshift(curr);
      curr = previous[curr];
    }
    
    // If start and end are not connected
    if (path[0] !== startNode) return null;
    
    // Collect step descriptions
    const pathSteps = [];
    for (let i = 0; i < path.length - 1; i++) {
      const edgeKey = `${path[i]}->${path[i+1]}`;
      pathSteps.push({
        from: path[i],
        to: path[i+1],
        desc: stepDescriptions[edgeKey] || "Proceed along the walkway."
      });
    }
    
    return {
      path,
      steps: pathSteps,
      distance: distances[endNode]
    };
  }

  function calculateRoute(startId, endId) {
    const startPlace = allPlaces.find(p => p.id === startId);
    const endPlace = allPlaces.find(p => p.id === endId);
    
    const startBlock = startPlace.blockId;
    const endBlock = endPlace.blockId;
    
    const startBlockName = BMSCE_DATA.blocks[startBlock].name;
    const endBlockName = BMSCE_DATA.blocks[endBlock].name;
    
    stepsList.innerHTML = "";
    
    // If same block navigation
    if (startBlock === endBlock) {
      routeBadgeText.textContent = "Intra-Block Route";
      routeTimeText.textContent = "~ 1 min walk";
      
      // Step 1: Start Location Notice
      addStep(1, `Start at <strong>${startPlace.name}</strong> (${startPlace.floor})`, `Inside ${startBlockName}.`);
      
      // Step 2: Floor Transition
      if (startPlace.floor !== endPlace.floor) {
        addStep(
          2, 
          `Go from <strong>${startPlace.floor}</strong> to <strong>${endPlace.floor}</strong>`,
          endPlace.lift_hint ? `Use the nearest stairs or lift: ${endPlace.lift_hint}.` : "Use the primary staircase."
        );
        addStep(3, `Navigate to <strong>${endPlace.name}</strong>`, endPlace.location);
      } else {
        addStep(2, `Locate <strong>${endPlace.name}</strong> on the same floor`, endPlace.location);
      }
      
      // Map display
      activeRoutePath.style.display = "none";
      activeRoutePath.setAttribute("d", "");
      updateMapHighlights(null, startBlock, null); // Highlight only the active block
      
    } else {
      // Inter-block navigation
      routeBadgeText.textContent = "Inter-Block Route";
      routeTimeText.textContent = "~ 2-3 mins walk";
      
      // Step 1: Exit Start Block
      let exitDesc = `From ${startPlace.floor}, exit the building to the ground floor entrance.`;
      if (startPlace.floor === "Ground Floor") {
        exitDesc = "Walk to the main ground floor entrance of the building.";
      }
      addStep(1, `Exit <strong>${startBlockName}</strong>`, `Starting from ${startPlace.name}. ${exitDesc}`);
      
      // Step 2: Cross Campus (calculate shortest path)
      const routeInfo = findShortestPath(startBlock, endBlock);
      
      if (routeInfo && routeInfo.steps.length > 0) {
        // Build readable combined instructions for campus crossing
        const streetDirections = routeInfo.steps
          .map(s => s.desc)
          .filter(desc => desc && desc !== "")
          .join(" ");
          
        addStep(2, "Cross Campus Pathways", streetDirections);
        
        // Draw the exact coordinates along the roads
        drawMapRoute(routeInfo.path);
      } else {
        // Fallback in case of disconnected nodes
        addStep(2, "Cross Campus", `Exit ${startBlockName} and walk across the campus quad towards ${endBlockName}.`);
        drawMapRoute([startBlock, endBlock]);
      }
      
      // Step 3: Find room in destination block
      let floorTransition = "";
      if (endPlace.floor !== "Ground Floor") {
        floorTransition = `Head up to the <strong>${endPlace.floor}</strong> (${endPlace.lift_hint ? 'using ' + endPlace.lift_hint : 'via stairs'}). `;
      }
      addStep(3, `Locate <strong>${endPlace.name}</strong>`, `${floorTransition}${endPlace.location}`);
    }
    
    // Show results
    directionsResult.style.display = "block";
    resetRouteBtn.style.display = "inline-block";
    findRouteBtn.textContent = "Recalculate";
    
    // Scroll directions results panel into view on small screens
    directionsResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function addStep(num, title, desc) {
    const step = document.createElement("div");
    step.className = "step-item";
    step.innerHTML = `
      <span class="step-number"></span>
      <p>${title}</p>
      <div class="step-detail">${desc}</div>
    `;
    stepsList.appendChild(step);
  }

  function drawMapRoute(pathNodes) {
    // Generate coordinate list for SVG route path
    const coords = pathNodes.map(nodeId => {
      const node = BMSCE_DATA.roadNodes[nodeId];
      return node ? `${node.x},${node.y}` : null;
    }).filter(c => c !== null);
    
    if (coords.length > 0) {
      const pathD = `M ${coords.join(" L ")}`;
      activeRoutePath.setAttribute("d", pathD);
      activeRoutePath.style.display = "block";
    }
    
    // Highlight start and end blocks on map
    const startBlock = pathNodes[0];
    const endBlock = pathNodes[pathNodes.length - 1];
    updateMapHighlights(null, startBlock, endBlock);
  }

  // --- Modal & Classroom Availability Dialog ---

  function openRoomModal(roomId) {
    activeModalRoomId = roomId;
    const place = allPlaces.find(p => p.id === roomId);
    if (!place) return;

    const statusInfo = getRoomCurrentStatus(roomId);
    const schedule = getRoomScheduleState(roomId);
    
    // Populate simple info
    modalTitle.textContent = place.name;
    modalBlockBadge.textContent = BMSCE_DATA.blocks[place.blockId].name;
    modalBlockBadge.className = `block-badge block-tag ${place.blockId}`;
    modalFloorInfo.textContent = place.floor;
    modalLocationText.textContent = place.location;
    
    // Lift info display
    if (place.lift_hint && place.lift_hint !== "None required (Ground Floor)") {
      modalLiftContainer.style.display = "flex";
      modalLiftText.textContent = `Lifts available: ${place.lift_hint}`;
    } else {
      modalLiftContainer.style.display = "none";
    }

    // Initialize Availability Toggle state
    availabilityToggle.checked = statusInfo.isOccupied;

    updateModalStatusCard(statusInfo.isOccupied, statusInfo.timeLabel);
    
    // Populate Hourly Schedule Timeline
    modalTimeline.innerHTML = "";
    HOURS.forEach(hour => {
      const isHourOccupied = schedule[hour.value];
      const isCurrent = hour.value === statusInfo.currentHour;
      
      const hourBlock = document.createElement("div");
      hourBlock.className = `timeline-hour ${isHourOccupied ? 'occupied' : 'free'} ${isCurrent ? 'active' : ''}`;
      if (isCurrent) {
        hourBlock.style.borderColor = "var(--accent-pink)";
        hourBlock.style.background = "rgba(236, 72, 153, 0.08)";
      }
      
      hourBlock.innerHTML = `
        <span class="timeline-time">${hour.label}</span>
        <span class="timeline-status-dot ${isHourOccupied ? 'occupied' : 'free'}"></span>
        <span class="timeline-label">${isHourOccupied ? 'Class' : 'Free'}</span>
      `;
      
      modalTimeline.appendChild(hourBlock);
    });

    // Show native dialog modal
    if (typeof roomModal.showModal === "function") {
      roomModal.showModal();
    } else {
      roomModal.setAttribute("open", "");
      roomModal.style.display = "block";
    }
  }

  function updateModalStatusCard(isOccupied, timeLabel) {
    if (isOccupied) {
      modalStatusCard.style.borderColor = "rgba(239, 68, 68, 0.25)";
      modalStatusCard.style.background = "rgba(239, 68, 68, 0.03)";
      modalStatusDot.className = "status-dot-large pj-color"; // using red/purple accent
      modalStatusDot.style.backgroundColor = "var(--accent-red)";
      modalStatusLabel.textContent = "OCCUPIED NOW";
      modalStatusLabel.style.color = "var(--accent-red)";
      modalStatusDesc.textContent = `A class/session is currently in progress during the ${timeLabel} slot.`;
    } else {
      modalStatusCard.style.borderColor = "rgba(16, 185, 129, 0.25)";
      modalStatusCard.style.background = "rgba(16, 185, 129, 0.03)";
      modalStatusDot.className = "status-dot-large mech-color"; // green accent
      modalStatusDot.style.backgroundColor = "var(--accent-green)";
      modalStatusLabel.textContent = "AVAILABLE NOW";
      modalStatusLabel.style.color = "var(--accent-green)";
      modalStatusDesc.textContent = `This room is currently empty and free for study or activities.`;
    }
  }

  // Toggle availability state
  availabilityToggle.addEventListener("change", () => {
    if (!activeModalRoomId) return;
    
    const schedule = getRoomScheduleState(activeModalRoomId);
    const statusInfo = getRoomCurrentStatus(activeModalRoomId);
    
    // Toggle current hour slot
    const newOccupiedState = availabilityToggle.checked;
    schedule[statusInfo.currentHour] = newOccupiedState;
    
    // Save state back to localStorage
    saveRoomScheduleState(activeModalRoomId, schedule);
    
    // Update modal card elements
    updateModalStatusCard(newOccupiedState, statusInfo.timeLabel);
    
    // Update active highlight slot in the modal timeline
    renderDirectory(); // Refresh background directory listing
    
    // Re-open/refresh modal data to redraw timeline with new dot states
    openRoomModal(activeModalRoomId);
  });

  // Modal Action: Set as Destination
  modalDirectionsBtn.addEventListener("click", () => {
    if (activeModalRoomId) {
      endSelect.value = activeModalRoomId;
      if (typeof roomModal.close === "function") {
        roomModal.close();
      } else {
        roomModal.removeAttribute("open");
        roomModal.style.display = "none";
      }
      
      // If start position is already selected, auto-calculate route
      if (startSelect.value) {
        calculateRoute(startSelect.value, activeModalRoomId);
      } else {
        alert(`Destination set to ${allPlaces.find(p => p.id === activeModalRoomId).name}. Now select a starting point to navigate.`);
        startSelect.focus();
      }
    }
  });

  // Modal Closers
  function closeModal() {
    if (typeof roomModal.close === "function") {
      roomModal.close();
    } else {
      roomModal.removeAttribute("open");
      roomModal.style.display = "none";
    }
    activeModalRoomId = null;
  }
  
  closeModalBtn.addEventListener("click", closeModal);
  modalCloseBtn.addEventListener("click", closeModal);
  
  // Close modal when clicking backdrop
  roomModal.addEventListener("click", (e) => {
    const dialogDimensions = roomModal.getBoundingClientRect();
    if (
      e.clientX < dialogDimensions.left ||
      e.clientX > dialogDimensions.right ||
      e.clientY < dialogDimensions.top ||
      e.clientY > dialogDimensions.bottom
    ) {
      closeModal();
    }
  });

  // --- Initial Setup Execution ---
  populateDropdowns();
  renderDirectory();
  updateMapHighlights("all");
});
