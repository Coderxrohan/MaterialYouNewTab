/*
 * Material You NewTab
 * Copyright (c) 2023-2025 XengShi
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 * You should have received a copy of the GNU General Public License along with this program.
 * If not, see <https://www.gnu.org/licenses/>.
 */

// ------------------------Google App Menu-----------------------------------
document.addEventListener("DOMContentLoaded", function () {
    const iconContainer = document.getElementById("iconContainer");
    const googleAppsCont = document.getElementById("googleAppsCont");
    const googleAppsCheckbox = document.getElementById("googleAppsCheckbox");

    let dragSrcEl = null;

    googleAppsCont.addEventListener("click", function (event) {
        const isMenuVisible = iconContainer.style.display === "grid";
        iconContainer.style.display = isMenuVisible ? "none" : "grid";

        if (!isMenuVisible) {
            googleAppsCont.classList.add("menu-open");
            enableDragAndDrop();
        } else {
            googleAppsCont.classList.remove("menu-open");
        }

        event.stopPropagation();
    });

    document.addEventListener("click", function (event) {
        if (event.target.closest(".icon-item")) return;

        const isClickInside =
            iconContainer.contains(event.target) || googleAppsCont.contains(event.target);

        if (!isClickInside && iconContainer.style.display === "grid") {
            iconContainer.style.display = "none";
            googleAppsCont.classList.remove("menu-open");
        }
    });

    function handleDragStart(e) {
        dragSrcEl = this;
        e.dataTransfer.effectAllowed = "move";
    }

    function handleDragOver(e) {
        e.preventDefault();
        return false;
    }

    function handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();

        if (dragSrcEl === this) return;

        const children = [...iconContainer.children];
        const srcIndex = children.indexOf(dragSrcEl);
        const targetIndex = children.indexOf(this);

        if (srcIndex < targetIndex) {
            iconContainer.insertBefore(dragSrcEl, this.nextSibling);
        } else {
            iconContainer.insertBefore(dragSrcEl, this);
        }

        saveOrder();
    }

    function enableDragAndDrop() {
        const items = iconContainer.querySelectorAll(".icon-item");
        items.forEach(item => {
            item.draggable = true;
            item.addEventListener("dragstart", handleDragStart);
            item.addEventListener("dragover", handleDragOver);
            item.addEventListener("drop", handleDrop);
        });
    }

    function saveOrder() {
        const order = Array.from(
            iconContainer.querySelectorAll(".icon-item")
        ).map(item => item.outerHTML);

        chrome.storage.local.set({ googleAppsOrder: order });
    }

    chrome.storage.local.get(["googleAppsOrder"], (result) => {
        if (result.googleAppsOrder) {
            iconContainer.innerHTML = "";
            result.googleAppsOrder.forEach(html => {
                iconContainer.insertAdjacentHTML("beforeend", html);
            });
        }
        enableDragAndDrop();
    });

    googleAppsCheckbox.addEventListener("change", function () {
        saveCheckboxState("googleAppsCheckboxState", googleAppsCheckbox);
        if (googleAppsCheckbox.checked) {
            googleAppsCont.style.display = "flex";
            saveDisplayStatus("googleAppsDisplayStatus", "flex");
        } else {
            googleAppsCont.style.display = "none";
            saveDisplayStatus("googleAppsDisplayStatus", "none");
        }
    });

    loadCheckboxState("googleAppsCheckboxState", googleAppsCheckbox);
    loadDisplayStatus("googleAppsDisplayStatus", googleAppsCont);
});
