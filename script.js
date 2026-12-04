/*jslint browser*/
/*global document, window*/

function calculateTotal() {
    let quantityInput = document.getElementById("calc-quantity");
    let resultDiv = document.getElementById("calc-result");
    let errorDiv = document.getElementById("calc-error");

    resultDiv.textContent = "";
    errorDiv.textContent = "";

    let quantityStr = quantityInput.value.trim();
    let matchResult = quantityStr.match(/^\d+$/);

    if (matchResult === null) {
        errorDiv.textContent = (
            "Ошибка: введите корректное целое число (только цифры)!"
        );
        return;
    }

    let quantity = parseInt(quantityStr, 10);
    if (quantity <= 0) {
        errorDiv.textContent = (
            "Ошибка: количество должно быть больше нуля!"
        );
        return;
    }

    let selectedRadio = document.querySelector(
        "input[name=service-type]:checked"
    );
    if (!selectedRadio) {
        return;
    }

    let basePrice = parseInt(selectedRadio.value, 10);
    let typeValue = selectedRadio.dataset.type;
    let optionModifier = 0;
    let propertyModifier = 0;

    let selectContainer = document.getElementById(
        "calc-select-container"
    );
    let checkboxContainer = document.getElementById(
        "calc-checkbox-container"
    );

    if (typeValue === "1") {
        selectContainer.style.display = "none";
        checkboxContainer.style.display = "none";
    } else if (typeValue === "2") {
        selectContainer.style.display = "block";
        checkboxContainer.style.display = "none";

        let productSelect = document.getElementById(
            "calc-product-select"
        );
        optionModifier = parseInt(productSelect.value, 10);
    } else if (typeValue === "3") {
        selectContainer.style.display = "none";
        checkboxContainer.style.display = "block";

        let productCheckbox = document.getElementById(
            "calc-product-checkbox"
        );
        if (productCheckbox.checked) {
            propertyModifier = parseInt(
                productCheckbox.dataset.price,
                10
            );
        }
    }

    let unitPrice = basePrice + optionModifier + propertyModifier;
    let total = quantity * unitPrice;

    resultDiv.textContent = (
        "Стоимость заказа: " + total + " руб. " +
        "(Цена за ед.: " + unitPrice + " руб.)"
    );
}

window.addEventListener("DOMContentLoaded", function () {
    let quantityInput = document.getElementById("calc-quantity");
    let radios = document.querySelectorAll("input[name=service-type]");
    let productSelect = document.getElementById(
        "calc-product-select"
    );
    let productCheckbox = document.getElementById(
        "calc-product-checkbox"
    );

    if (quantityInput.value === "") {
        quantityInput.value = "1";
    }

    quantityInput.addEventListener("input", calculateTotal);

    radios.forEach(function (radio) {
        radio.addEventListener("change", calculateTotal);
    });

    productSelect.addEventListener("change", calculateTotal);
    productCheckbox.addEventListener("change", calculateTotal);

    calculateTotal();
});

/* Галерея-слайдер (Задание №7) */
(function () {
    "use strict";

    let gallery = document.querySelector("[data-gallery]");
    if (!gallery) {
        return;
    }

    let track = gallery.querySelector("[data-gallery-track]");
    let slides = gallery.querySelectorAll(".gallery-slide");
    let prevButton = gallery.querySelector("[data-gallery-prev]");
    let nextButton = gallery.querySelector("[data-gallery-next]");
    let dotsContainer = document.querySelector(
        "[data-gallery-dots]"
    );
    let status = document.querySelector("[data-gallery-status]");
    let currentPage = 0;
    let pages = 0;
    let renderedPages = 0;

    function getVisibleCount() {
        if (window.matchMedia("(max-width: 767.98px)").matches) {
            return 1;
        }
        return 3;
    }

    function getPageCount() {
        return Math.ceil(slides.length / getVisibleCount());
    }

    function updateControls() {
        status.textContent = (
            "Страница " + (currentPage + 1) + " из " + pages
        );
        prevButton.disabled = currentPage === 0;
        nextButton.disabled = currentPage === pages - 1;
    }

    function updateDots() {
        let dots = dotsContainer.querySelectorAll(".gallery-dot");

        for (let i = 0; i < dots.length; i += 1) {
            if (i === currentPage) {
                dots[i].classList.add("is-active");
                dots[i].setAttribute("aria-current", "true");
            } else {
                dots[i].classList.remove("is-active");
                dots[i].removeAttribute("aria-current");
            }
        }
    }

    function showPage() {
        track.style.transform = (
            "translateX(-" + (currentPage * 100) + "%)"
        );
        updateControls();
        updateDots();
    }

    function setPage(page) {
        if (page < 0) {
            page = 0;
        }
        if (page > pages - 1) {
            page = pages - 1;
        }
        currentPage = page;
        showPage();
    }

    function handleDotClick(event) {
        let page = parseInt(
            event.currentTarget.getAttribute("data-page"),
            10
        );
        setPage(page);
    }

    function renderDots() {
        while (dotsContainer.firstChild) {
            dotsContainer.removeChild(dotsContainer.firstChild);
        }

        for (let i = 0; i < pages; i += 1) {
            let button = document.createElement("button");

            button.type = "button";
            button.className = "gallery-dot";
            button.setAttribute("data-page", String(i));
            button.setAttribute(
                "aria-label",
                "Перейти на страницу " + (i + 1)
            );
            button.addEventListener("click", handleDotClick);
            dotsContainer.appendChild(button);
        }
    }

    function refreshGallery() {
        let newPages = getPageCount();

        if (currentPage > newPages - 1) {
            currentPage = newPages - 1;
        }
        if (newPages !== renderedPages) {
            pages = newPages;
            renderedPages = newPages;
            renderDots();
        }
        showPage();
    }

    prevButton.addEventListener("click", function () {
        setPage(currentPage - 1);
    });

    nextButton.addEventListener("click", function () {
        setPage(currentPage + 1);
    });

    window.addEventListener("resize", refreshGallery);

    refreshGallery();
}());
