const elements = document.querySelectorAll(".element");

const infoPanel = document.getElementById("element-info");

elements.forEach(element => {

    element.addEventListener("mouseenter", () => {

        element.style.transform = "scale(1.12)";
        element.style.zIndex = "10";

        infoPanel.innerHTML = `
            <h2>${element.dataset.name} (${element.dataset.symbol})</h2>

            <p>
                <strong>Atomic Number:</strong>
                ${element.dataset.atomicNumber}
            </p>

            <p>
                <strong>Category:</strong>
                ${element.dataset.category}
            </p>

            <p>
                <strong>State:</strong>
                ${element.dataset.state}
            </p>
        `;
    });

    element.addEventListener("mouseleave", () => {

        element.style.transform = "";
        element.style.zIndex = "";

    });

});