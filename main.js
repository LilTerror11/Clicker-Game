
const button = document.getElementById("button");
const valueDisplay = document.getElementById("value");
const upgradesDiv = document.getElementById("upgrades");
const buildingsDiv = document.getElementById("buildings");
const buildingsUl = document.getElementById("buildingsUl");
const buttonDiv = document.getElementById("button-div");

const upgradeDisplay = document.getElementById("info");
const upgradeTitle = document.getElementById("title");
const upgradeImg = document.getElementById("img");
const upgradeDesc = upgradeDisplay.querySelector("p");
const upgradeCost = document.getElementById("cost");

let data = {
    clickMultiplier: 1,
    clickPower: 1,
    doubleClickChance: 0,
}

const loadedUpgrades = {};
const loadedUpgradesDiv = document.getElementById("loadedUpgrades");
const loadedBuildings = {};
const loadedBuildingsDiv = document.getElementById("loadedBuildings");

let counter = 0;
let upgrades = {
    "second-mouse": {
        "title": "A Deluxe M629 modular mouse",
        "desc": "(Search \"worst mouse ever\") Get a second mouse, and double you click power! but like, why, you can get a auto clicker.",
        "unlocks": [],
        "cost": 100,
        "img": "img/bad-mouse.png"
    },
    "click-store": {
        "title": "Click Store",
        "desc": "A black market store that uses clicks insted of dollars. SHH, don't tell the FBI.",
        "unlocks": ["second-mouse"],
        "cost": 25,
        "img": "img/click-store.png"
    },
    "faulty-cable": {
        "title": "Cut your mouse cable!",
        "desc": "This will make your mouse buggy, and cause it to double click 20% of the time",
        "unlocks": [],
        "cost": 50,
        "img": "img/cut-cable.png"
    },
    "save-button": {
        "title": "Save Button",
        "desc": "You can auto save, but what if your progress didn't save? well say good bye to paranoia!",
        "unlocks": [],
        "cost": 200,
        "img": "img/save-button.png"
    },
    "auto-saving": {
        "title": "Auto Saving",
        "desc": "Never said progress was free. you gota earn it, by buying this!",
        "unlocks": ["save-button"],
        "cost": 25,
        "img": "img/auto-saving.png"
    }
};

let buildings = {
    "auto-clicker": {
        "title": "Auto Clicker!",
        "desc": "These are highly illegal, use at own risk",
        "baseCost": 50,
        "costFunction": (b, n) => {
            return b * n
        },
        "img": "img/tile-background.png",
    }
}


defineUpgradeTree("click-power", "Click Power", "You click harder! each click now makes +1 cs", "img/click-power$.png", 100, (c, i) => {return c * i * i}, 4)

function defineUpgrade(ID, title, cost = 0, desc = "", img = "img/tile-background.png", unlocks = []) {
    let upgrade = {
        title: title,
        cost: cost,
        desc: desc,
        img: img,
        unlocks: unlocks
    }
    upgrades[ID] = upgrade
}

function setUpgradeCost(ID, cost) {
    upgrades[ID].cost = cost;
}

function setUpgradeDisplay(ID, title = null, desc = null, img = null) {
    if (title != null) {
        upgrade[ID].title = title
    }
    if (desc != null) {
        upgrade[ID].desc = desc
    }
    if (img != null) {
        upgrade[ID].img = img
    }
}

function defineUpgradeTree(baseID, baseTitle, baseDesc, baseImg, baseCost, costFunction, count, useSameImage=false) {
    for (let i = 0; i < count; i++) {
        let unlocks = []
        if (i + 1 < count) {
            unlocks = [baseID + "-" + (i + 1)]
        }
        let img = baseImg
        if (!useSameImage) {
            img = img.replaceAll("$", i)
        }
        defineUpgrade(baseID + "-" + i, baseTitle + " " + (i + 1), costFunction(baseCost, i + 1), baseDesc, img, unlocks)
    }
}

let onBuyData = {}

function onBuy(upgradeID, callback) {
    if (unlockedUpgrades.includes(upgradeID)) {
        callback(false)
    } else {
        onBuyData[upgradeID] = callback
    }
}

function onFirstBuy(upgradeID, callback) {
    if (!unlockedUpgrades.includes(upgradeID)) {
        onBuyData[upgradeID] = callback
    }
}

let revealedUpgrades = ["click-store", "faulty-cable", "auto-saving", "click-power-0"];
let unlockedUpgrades = [];

let buildingData = {

}

let storage;
const saveButton = document.createElement("button")
saveButton.id = "save-button";
saveButton.addEventListener("click", () => {
    counter *= 0.99;
    counter = Math.round(counter * 10) / 10;
    updateClicks()
    saveData()})
saveButton.innerText = "Save"

function addStorageValue(id, value) {
    if (storage[id]) {
        return storage[id]
    } else {
        storage[id] = value;
        return value;
    }
}

function addDataVaue(id, value) {
    if (!data[id]) {
        data[id] = value;
    }
}

function loadData() {
    let raw_data = localStorage.getItem("clicker-game-data");
    if (!raw_data) {
        raw_data = "{}"
    }
    storage = JSON.parse(raw_data);
    unlockedUpgrades = addStorageValue("unlockedUpgrades", unlockedUpgrades)
    data = addStorageValue("data", data)
    revealedUpgrades = addStorageValue("revealedUpgrades", revealedUpgrades)
    counter = addStorageValue("counter", counter)

    // Setup DATA values
    addDataVaue("clickMultiplier", 1);
    addDataVaue("clickPower", 1);
    addDataVaue("doubleClickChance", 0);
    updateClicks()
}

function setupBuyListeners() {
    onBuy("save-button", () => buttonDiv.appendChild(saveButton))
    onBuy("auto-saving", (first) => {
        if (first) {
            saveData()
        }
        setInterval(saveData, 30000)
    })
    onFirstBuy("second-mouse", () => {
        data.clickMultiplier++;
    })
    onFirstBuy("faulty-cable", () => {
        data.doubleClickChance += 0.2;
    })

    onFirstBuy("click-power-0", () => {data.clickPower++;})
    onFirstBuy("click-power-1", () => {data.clickPower+= 2;})
    onFirstBuy("click-power-2", () => {data.clickPower+= 4;})
    onFirstBuy("click-power-3", () => {data.clickPower+= 8;})
}

function saveData() {
    console.log("saving")
    localStorage.setItem("clicker-game-data", JSON.stringify({
        counter: counter,
        data: data,
        unlockedUpgrades: unlockedUpgrades,
        revealedUpgrades: revealedUpgrades
    }));
}

function updateClicks() {
    valueDisplay.textContent = counter;
    document.getElementById("inrange")?.classList.toggle("cost", counter >= parseInt(document.getElementById("inrange").textContent));
}

function displayUpgradeInfo(id) {
    clearInfo();
    const upgrade = upgrades[id];
    upgradeTitle.textContent = upgrade.title;
    upgradeDesc.innerHTML = `Cost: <b id="inrange">${upgrade.cost}</b>cs<br>${upgrade.desc}`;
    document.getElementById("inrange").classList.toggle("cost", counter >= upgrade.cost);
}

function clearInfo() {
    upgradeTitle.textContent = "";
    upgradeDesc.textContent = "";
}

function tryBuyUpgrade(id) {
    const upgrade = upgrades[id];
    if (counter >= upgrade.cost) {
        buyUpgrade(id);
        counter -= upgrade.cost;
        return true
    }
    return false
}

function buyUpgrade(id) {
    unlockedUpgrades.push(id);
    let revealUpgrades = upgrades[id].unlocks;
    for (let upgrade of revealUpgrades) {
        if (!revealedUpgrades.includes(upgrade)) {
            revealedUpgrades.push(upgrade);
            addUpgrade(upgrade);
        }
    }
    if (onBuyData[id]) {
        onBuyData[id](true)
    }
}

function addUpgrade(id) {
    upgradesDiv.appendChild(loadedUpgrades[id])
}

function setupDisplayUpgrade(id) {
    const upgrade = upgrades[id];
    const upgradeElement = document.createElement("img");
    upgradeElement.src = upgrade.img;
    upgradeElement.setAttribute("upgrade-id", id);
    upgradeElement.addEventListener("mouseover", (e) => {
        displayUpgradeInfo(id);
    })
    //upgradeElement.addEventListener("mouseout", clearInfo)
    upgradeElement.addEventListener("click", (e) => {
        if (tryBuyUpgrade(id)) {
            clearInfo();
            upgradeElement.remove();
            updateClicks();
        }
    })
    loadedUpgradesDiv.appendChild(upgradeElement)
    loadedUpgrades[id] = upgradeElement
}

function setupDisplayBuilding(id) {
    const building = buildings[id];
    const buildingElement = document.createElement("li")
    buildingElement.innerHTML = `
    <img src="${building.img}"><span>${building.title}</span><span class="count">(0)</span><br><span class="cost">0 cs</span>
    `
    loadedBuildingsDiv.appendChild(buildingElement)
    loadedBuildings[id] = {
        cost: 0,
        elmnt: buildingElement
    }
}

function addBuilding(id) {
    buildingsUl.appendChild(loadedBuildings[id].elmnt)
}

loadData()
setupBuyListeners()

for (let upgradeID in upgrades) {
    setupDisplayUpgrade(upgradeID);
    if (revealedUpgrades.includes(upgradeID) && !unlockedUpgrades.includes(upgradeID)) {
        addUpgrade(upgradeID)
    }
}

for (let buidlingID in buildings) {
    setupDisplayBuilding(buidlingID);
    addBuilding(buidlingID)
}

button.addEventListener("click", () => {
    counter += data.clickPower * data.clickMultiplier;

    if (Math.random() < data.doubleClickChance) {
        counter += data.clickPower * data.clickMultiplier;
    }

    updateClicks();
})
