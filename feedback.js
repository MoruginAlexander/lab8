/*jslint browser*/
/*global document, window, fetch*/

(function () {
    "use strict";

    var STORAGE_KEY = "lab8.feedback.values";
    var FEEDBACK_HASH = "#feedback";
    var PHONE_ERROR = (
        "Введите корректный номер телефона: 10–15 цифр. " +
        "Можно использовать +, пробелы, скобки и дефисы."
    );
    var dialog = document.getElementById("feedback-dialog");
    var form = document.getElementById("feedback-form");
    var status = document.getElementById("feedback-status");
    var submitButton = document.getElementById("feedback-submit");
    var closeButton = document.querySelector("[data-feedback-close]");
    var openButtons = document.querySelectorAll("[data-feedback-open]");
    var fullname = document.getElementById("feedback-fullname");
    var email = document.getElementById("feedback-email");
    var phone = document.getElementById("feedback-phone");
    var organization = document.getElementById("feedback-organization");
    var message = document.getElementById("feedback-message");
    var consent = document.getElementById("feedback-consent");
    var gotcha = document.getElementById("feedback-gotcha");
    var isSubmitting = false;
    var i = 0;

    if (!dialog || !form || !status || !submitButton || !phone) {
        return;
    }

    function setStatus(text, type) {
        status.textContent = text;
        status.className = "feedback-status";
        if (type) {
            status.classList.add("is-" + type);
        }
    }

    function collectValues() {
        return {
            consent: consent.checked,
            email: email.value,
            fullname: fullname.value,
            message: message.value,
            organization: organization.value,
            phone: phone.value
        };
    }

    function isPhoneValid(value) {
        return /^\+?(?:[0-9][\s()\-]*){10,15}$/.test(value);
    }

    function updatePhoneValidity() {
        if (phone.value === "") {
            phone.setCustomValidity("");
            return;
        }
        if (isPhoneValid(phone.value)) {
            phone.setCustomValidity("");
        } else {
            phone.setCustomValidity(PHONE_ERROR);
        }
    }

    function isFormEmpty(values) {
        return (
            values.fullname === "" &&
            values.email === "" &&
            values.phone === "" &&
            values.organization === "" &&
            values.message === "" &&
            values.consent === false
        );
    }

    function clearSaved() {
        try {
            window.localStorage.removeItem(STORAGE_KEY);
        } catch (ignore) {
            // Хранилище может быть недоступно в приватном режиме.
        }
    }

    function saveForm() {
        var values = collectValues();

        if (isFormEmpty(values)) {
            clearSaved();
            return;
        }

        try {
            window.localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(values)
            );
        } catch (ignore) {
            // Хранилище может быть недоступно в приватном режиме.
        }
    }

    function restoreForm() {
        var saved = null;

        try {
            saved = JSON.parse(
                window.localStorage.getItem(STORAGE_KEY)
            );
        } catch (ignore) {
            saved = null;
        }

        form.reset();

        if (!saved || typeof saved !== "object") {
            updatePhoneValidity();
            return;
        }

        if (typeof saved.fullname === "string") {
            fullname.value = saved.fullname;
        }
        if (typeof saved.email === "string") {
            email.value = saved.email;
        }
        if (typeof saved.phone === "string") {
            phone.value = saved.phone;
        }
        if (typeof saved.organization === "string") {
            organization.value = saved.organization;
        }
        if (typeof saved.message === "string") {
            message.value = saved.message;
        }
        consent.checked = saved.consent === true;
        updatePhoneValidity();
    }

    function showDialog() {
        if (!dialog.open) {
            restoreForm();
            if (typeof dialog.showModal === "function") {
                dialog.showModal();
            } else {
                dialog.setAttribute("open", "open");
                fullname.focus();
            }
            setStatus("", "");
        }
        document.body.classList.add("feedback-open");
    }

    function hideDialog() {
        saveForm();
        if (typeof dialog.close === "function" && dialog.open) {
            dialog.close();
        } else {
            dialog.removeAttribute("open");
        }
        document.body.classList.remove("feedback-open");
    }

    function requestClose() {
        hideDialog();
        if (window.location.hash === FEEDBACK_HASH) {
            if (
                window.history.state &&
                window.history.state.feedback === true
            ) {
                window.history.back();
            } else {
                window.history.replaceState(
                    null,
                    "",
                    window.location.pathname + window.location.search
                );
            }
        }
    }

    function openFromButton() {
        if (window.location.hash !== FEEDBACK_HASH) {
            window.history.pushState(
                {feedback: true},
                "",
                FEEDBACK_HASH
            );
        }
        showDialog();
    }

    function handlePopState() {
        if (window.location.hash === FEEDBACK_HASH) {
            showDialog();
        } else {
            hideDialog();
        }
    }

    function setSubmitting(sending) {
        isSubmitting = sending;
        submitButton.disabled = sending;
        if (sending) {
            submitButton.textContent = "Отправка...";
            form.setAttribute("aria-busy", "true");
        } else {
            submitButton.textContent = "Отправить";
            form.setAttribute("aria-busy", "false");
        }
    }

    function getErrorMessage(data) {
        if (data && data.error && data.error.message) {
            return data.error.message;
        }
        if (data && data.message) {
            return data.message;
        }
        return "Сервер отклонил отправку. Попробуйте ещё раз.";
    }

    function handleSubmit(event) {
        var values;
        var endpoint;

        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        if (gotcha && gotcha.value !== "") {
            setStatus("Спасибо! Сообщение успешно отправлено.", "success");
            form.reset();
            updatePhoneValidity();
            clearSaved();
            return;
        }

        endpoint = form.getAttribute("action");
        if (!endpoint) {
            setStatus(
                "Ошибка: не настроен адрес сервера для отправки формы.",
                "error"
            );
            return;
        }

        updatePhoneValidity();
        if (!isPhoneValid(phone.value)) {
            setStatus(PHONE_ERROR, "error");
            phone.focus();
            return;
        }

        values = collectValues();
        if (values.consent === true) {
            values.consent = "Да";
        } else {
            values.consent = "Нет";
        }

        setStatus("Отправка сообщения...", "pending");
        setSubmitting(true);

        fetch(endpoint, {
            body: JSON.stringify(values),
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json"
            },
            method: "POST"
        }).then(function (response) {
            return response.json().catch(function () {
                return {};
            }).then(function (data) {
                return {data, response};
            });
        }).then(function (result) {
            var data = result.data;
            var failed = !result.response.ok;

            if (
                data.status === "error" ||
                data.success === false ||
                data.ok === false
            ) {
                failed = true;
            }

            if (failed) {
                setStatus(
                    "Ошибка: " + getErrorMessage(data),
                    "error"
                );
                return;
            }

            setStatus(
                "Спасибо! Сообщение успешно отправлено.",
                "success"
            );
            form.reset();
            updatePhoneValidity();
            clearSaved();
        }).catch(function () {
            setStatus(
                "Ошибка: не удалось отправить сообщение. " +
                "Проверьте подключение к интернету и попробуйте ещё раз.",
                "error"
            );
        }).then(function () {
            setSubmitting(false);
        });
    }

    while (i < openButtons.length) {
        openButtons[i].addEventListener("click", openFromButton);
        i += 1;
    }

    if (closeButton) {
        closeButton.addEventListener("click", requestClose);
    }

    dialog.addEventListener("cancel", function (event) {
        event.preventDefault();
        requestClose();
    });

    dialog.addEventListener("click", function (event) {
        if (event.target === dialog) {
            requestClose();
        }
    });

    form.addEventListener("submit", handleSubmit);
    form.addEventListener("input", saveForm);
    form.addEventListener("change", saveForm);
    phone.addEventListener("input", updatePhoneValidity);
    phone.addEventListener("change", updatePhoneValidity);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("hashchange", handlePopState);

    if (window.location.hash === FEEDBACK_HASH) {
        showDialog();
    }
}());
