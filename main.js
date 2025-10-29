
const button = document.getElementById("button");
const valueDisplay = document.getElementById("value");
const upgradesDiv = document.getElementById("upgrades");
const buttonDiv = document.getElementById("buttonDiv")

const upgradeDisplay = document.getElementById("info");
const upgradeTitle = document.getElementById("title");
const upgradeImg = document.getElementById("img");
const upgradeDesc = upgradeDisplay.querySelector("p");
const upgradeCost = document.getElementById("cost");

let images = [];
let data = {}

const loadedImages = {};
const loadedImagesDiv = document.getElementById("loadedImages");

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

let onBuyData = {}

function onBuy(upgradeID, callback) {
    if (unlockedUpgrades.includes(upgradeID)) {
        callback(false)
    } else {
        onBuyData[upgradeID] = callback
    }
}

let revealedUpgrades = ["click-store", "faulty-cable", "auto-saving"];
let unlockedUpgrades = [];

let storage;
const saveButton = document.createElement("button")
saveButton.id = "save-button";
saveButton.addEventListener("click", saveData)

function loadData() {
    let raw_data = localStorage.getItem("clicker-game-data");
    if (!raw_data) {
        raw_data = "{}"
    }
    storage = JSON.parse(raw_data);
    if (storage.unlockedUpgrades) {
        unlockedUpgrades = storage.unlockedUpgrades;
    } else {
        storage.unlockedUpgrades = unlockedUpgrades;
    }
    if (storage.data) {
        data = storage.data;
    } else {
        storage.data = data;
    }
    if (storage.reavealUpgrades) {
        revealedUpgrades = storage.revealedUpgrades;
    } else {
        storage.revealedUpgrades = revealedUpgrades;
    }
    if (storage.counter) {
        counter = storage.counter;
    } else {
        storage.counter = counter;
    }
}

function setupBuyListeners() {
    onBuy("save-button", () => buttonDiv.appendChild(saveButton))
    onBuy("auto-saving", (first) => {
        if (first) {
            saveData()
        }
        setInterval(saveData, 30000)
    })
}

function saveData() {
    console.log("saving")
    localStorage.setItem("clicker-game-data", JSON.stringify({
        counter: counter,
        unlockedUpgrades: unlockedUpgrades,
        visibleUpgrades: revealedUpgrades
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
    upgradeImg.appendChild(loadedImages[upgrade.img]);
    upgradeDesc.innerHTML = `Cost: <b id="inrange">${upgrade.cost}</b>cs<br>${upgrade.desc}`;
    document.getElementById("inrange").classList.toggle("cost", counter >= upgrade.cost);
}

function clearInfo() {
    upgradeTitle.textContent = "";
    upgradeImg.childNodes.forEach((node) => {loadedImagesDiv.appendChild(node)});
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
    let reavealUpgrades = upgrades[id].unlocks;
    if (onBuyData[id]) {
        onBuyData[id](true)
    }
    for (let upgrade of reavealUpgrades) {
        if (!revealedUpgrades.includes(upgrade)) {
            revealedUpgrades.push(upgrade);
            displayUpgrade(upgrade);
        }
    }
}

function displayUpgrade(id) {
    const upgrade = upgrades[id];
    const upgradeElement = document.createElement("img");
    upgradeElement.src = upgrade.img;
    upgradeElement.setAttribute("upgrade-id", id);
    upgradesDiv.appendChild(upgradeElement);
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
}

for (let upgradeID in upgrades) {
    let upgrade = upgrades[upgradeID];
    images.push(upgrade.img)
    if (revealedUpgrades.includes(upgradeID) && !unlockedUpgrades.includes(upgradeID)) {
        displayUpgrade(upgradeID);
    }
}

images.forEach((imgSrc) => {
    const img = new Image();
    img.src = imgSrc;
    loadedImages[imgSrc] = img;
});

button.addEventListener("click", () => {
    counter++;

    if (unlockedUpgrades.includes("faulty-cable")) {
        if (Math.random() < 0.2) {
            counter++;
        }
    }

    updateClicks();
})
