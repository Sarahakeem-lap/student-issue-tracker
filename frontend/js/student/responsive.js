/* ========== Mobile Sidebar ========== */

const openSidebar = document.getElementById("openSidebar");
const closeSidebar = document.getElementById("closeSidebar");
const sidebarScrim = document.getElementById("sidebarScrim");
const studentPage = document.querySelector(".page");

if (openSidebar && closeSidebar && sidebarScrim && studentPage) {

    openSidebar.addEventListener("click", () => {
        studentPage.classList.add("sidebar-open");
    });

    closeSidebar.addEventListener("click", () => {
        studentPage.classList.remove("sidebar-open");
    });

    sidebarScrim.addEventListener("click", () => {
        studentPage.classList.remove("sidebar-open");
    });

}