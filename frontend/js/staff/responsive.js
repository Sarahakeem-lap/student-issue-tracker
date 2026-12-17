const openSidebar = document.getElementById("openSidebar");
const closeSidebar = document.getElementById("closeSidebar");
const sidebar = document.querySelector(".sideBar");
const sidebarScrim = document.getElementById("sidebarScrim");

if (openSidebar && closeSidebar && sidebar && sidebarScrim) {

    function openMenu() {
        sidebar.classList.add("sidebar-open");
        sidebarScrim.classList.add("active");
    }

    function closeMenu() {
        sidebar.classList.remove("sidebar-open");
        sidebarScrim.classList.remove("active");
    }

    openSidebar.addEventListener("click", function () {
        if (sidebar.classList.contains("sidebar-open")) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    closeSidebar.addEventListener("click", closeMenu);
    sidebarScrim.addEventListener("click", closeMenu);
}