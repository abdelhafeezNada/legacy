
let servicesConfig = {};

// DOM elements
const $providerEmpty = $('#provider_empty');
const $customerNumbers = $('#customer_numbers');
const $customerNumber = $('#customer_number');
const $popupConfirmPayMessage = $('#popup_confirm_pay_message');
const $dueAmountInfo = $('#due_amount_info');
const $dueAmountValue = $('#due_amount_value');
const $serviceChargeValue = $('#service_charge_value');
const $eqvScValue = $('#eqv_sc_value');
const $h1 = $('#h_1');
const $h2 = $('#h_2');
const $h3 = $('#h_3');

// Load services configuration
async function loadServicesConfig() {
    try {
        const response = await fetch('config/services-config.json');
        servicesConfig = await response.json();
        console.log('Services config loaded successfully');
    } catch (error) {
        console.error('Error loading services config:', error);
    }
}

// Helper function to find service by ID
function findServiceConfig(serviceId) {
    return servicesConfig.services.find(s => s.id == serviceId);
}

// Helper function to find provider by ID
function findProviderConfig(providerId) {
    return servicesConfig.providers.find(p => p.id == providerId);
}

// Main service pattern function
function service_pattern(services, language) {
    let pattern_btn = '';
    const page_lang = language;

    services.forEach(serviceId => {
        if (!serviceId) return;

        const serviceConfig = findServiceConfig(serviceId);
        if (!serviceConfig) return;

        const nameEn = serviceConfig.displayNames.en;
        const nameAr = serviceConfig.displayNames.ar;
        const service = serviceId;

        if (page_lang === "en") {
            pattern_btn += `<button type="button" class="main_item black font" onclick="kiosk.Call(CMD_NEXT, PAGE_ENTER_PHONE, ${service})"><div class="center_icon">${nameEn}</div></button>`;
        } else {
            pattern_btn += `<button type="button" class="main_item black font" onclick="kiosk.Call(CMD_NEXT, PAGE_ENTER_PHONE, ${service})"><div class="center_icon">${nameAr}</div></button>`;
        }
    });

    const pattern = `<div class="main_container">${pattern_btn}</div>`;
    $providerEmpty.empty().append(pattern);
}

// Service settings configuration
function service_setting(id, language) {
    service_id = id;
    const serviceConfig = findServiceConfig(id);
    if (!serviceConfig) return;

    const providerConfig = findProviderConfig(serviceConfig.providerId);
    const icon = document.getElementById("type_icon");
    const icon_2 = document.getElementById("type_icon_2");

    // Set service properties from config
    const inputConfig = serviceConfig.inputConfig || {};
    const paymentConfig = serviceConfig.paymentConfig || {};
    const parameters = inputConfig.parameters || [];

    // Set global variables
    service_factors = paymentConfig.allowPartial ? 1 : 0;
    key2_name = parameters[1]?.name || "";
    key3_name = parameters[2]?.name || "";
    key2_id_min_length = parameters[1]?.minLength || 0;
    key2_id_max_length = parameters[1]?.maxLength || 0;
    key3_id_min_length = parameters[2]?.minLength || 0;
    key3_id_max_length = parameters[2]?.maxLength || 0;
    service_hiddenkey = "-1";
    page_language = language;

    // Language-specific settings
    if (page_language === "en") {
        icon_3 = serviceConfig.displayNames.en;
        due_amount_info = "amount";
        service_name = serviceConfig.displayNames.en;
        min_payment_text = `Minimum payment is ${paymentConfig.minAmount || 10} LE.`;
        parametername1 = parameters[0]?.name || "";
        parametername2 = parameters[1]?.name || "";
        parametername3 = parameters[2]?.name || "";
        service_vat_img = "";
    } else {
        icon_3 = serviceConfig.displayNames.ar;
        due_amount_info = "القيمة";
        service_name = serviceConfig.displayNames.ar;
        min_payment_text = `الحد الأدني هو ${paymentConfig.minAmount || 10} جنيهات.`;
        parametername1 = parameters[0]?.nameAr || "";
        parametername2 = parameters[1]?.nameAr || "";
        parametername3 = parameters[2]?.nameAr || "";
        service_vat_img = "";
    }

    // Set icons
    if (serviceConfig.icon) {
        icon.src = serviceConfig.icon;
    } else if (providerConfig?.logo) {
        icon.src = `images/logo_providers/${providerConfig.logo}`;
    }

    if (providerConfig?.logo) {
        icon_2.src = `images/logo_services/${providerConfig.logo}`;
        $("#nav_status_2").show();
        $("#nav_status_5").hide();
    } else {
        $("#nav_status_2").hide();
        $("#nav_status_5").show();
        if (page_language === "en") {
            $('#type_icon_3').html(`Service: <span style='color:#E60000;'>${icon_3}</span>`);
        } else {
            $('#type_icon_3').html(`الخدمة: <span style='color:#E60000;'>${icon_3}</span>`);
        }
    }

    enter_phone_text(inputConfig.type);
    customer_number_text(paymentConfig.requiresDueAmountCheck ? "client_id_with_due_bill_amount" : "only_client_id");
}

// Set service icon based on entry point
function set_service_icon(entry_point, language) {
    const icon = document.getElementById("type_icon");
    const icon_2 = document.getElementById("type_icon_2");
    page_name = entry_point;
    page_language = language;

    if (page_name === "enter_phone") {
        $("h3").empty();
        const phone_style = document.getElementById("phone").style;
        phone_style.fontSize = client_id_max_length > 18 ? "60px" : "60px";
    } else if (page_name === "get_banknotes") {
        $customerNumbers.empty();
        $customerNumber.empty();
        $popupConfirmPayMessage.empty();
        $dueAmountInfo.empty();
        $dueAmountValue.empty();
        $serviceChargeValue.empty();
        $eqvScValue.empty();
    }

    service_setting(service_id, page_language);
}

// Enter phone text configuration
function enter_phone_text(prm) {
    if (page_name !== "enter_phone") return;

    const value = prm;
    const $h3 = $("h3");

    if (page_language === "en") {
        switch (value) {
            case "mobile_phone":
                $h3.html("Enter the 11-digit mobile number and press &quot;next&quot;:");
                break;
            case "two_factors":
                $h3.html("Enter the following requirement numbers:");
                $h1.show().html(`Enter the ${parametername1} and press &quot;next&quot;:`);
                $h2.html(`Enter the ${parametername2} and press &quot;next&quot;:`);
                break;
            case "three_factors":
                $h3.html("Enter the following requirement numbers:");
                $h1.show().html(`Enter the ${parametername1} and press &quot;next&quot;:`);
                $h2.html(`Enter the ${parametername2} and press &quot;next&quot;:`);
                $h3.html(`Enter the ${parametername3} and press &quot;next&quot;:`);
                break;
            case "student_id":
                $h3.html(`Enter ${parametername1} and press &quot;next&quot;:`);
                break;
            case "account_number":
                $h3.html("Enter the account number and press &quot;next&quot;:");
                break;
            default:
                $h3.html("Please enter the required information:");
        }
    } else if (page_language === "ar") {
        switch (value) {
            case "mobile_phone":
                $h3.html(" &colon; &quot; أدخل رقم الهاتف المكون من 11 رقم  ثم إضغط &quot; التالي ");
                break;
            case "two_factors":
                $h3.html(" &colon; ادخل البيانات التالية");
                $h1.show().html(` &colon; &quot; ادخل ${parametername1} ثم اضغط &quot; التالي `);
                $h2.html(` &colon; &quot; ادخل ${parametername2} ثم اضغط &quot; التالي `);
                break;
            case "three_factors":
                $h3.html("&colon; ادخل البيانات التالية");
                $h1.show().html(` &colon; &quot; ادخل ${parametername1} ثم اضغط &quot; التالي `);
                $h2.html(` &colon; &quot; ادخل ${parametername2} ثم اضغط &quot; التالي `);
                $h3.html(` &colon; &quot; ادخل ${parametername3} ثم اضغط &quot; التالي `);
                break;
            case "student_id":
                $h3.html(` &colon; &quot; أدخل ${parametername1} ثم إضغط &quot; التالي `);
                break;
            case "account_number":
                $h3.html(" &colon; &quot; أدخل رقم الالى  ثم إضغط  &quot; التالي ");
                break;
            default:
                $h3.html("الرجاء إدخال المعلومات المطلوبة:");
        }
    }
}

// Customer number text configuration
function customer_number_text(prm) {
    if (page_name !== "get_banknotes") return;

    const value = prm;
    $dueAmountInfo.text(due_amount_info);

    if (page_language === "en") {
        switch (value) {
            case "only_client_id":
                $purchaseAmountValue.show();
                $serviceChargeValue.show();
                $totalAmountValueField.hide();
                $("#content_bill_page").hide();
                $customerNumbers.html(client_id);
                $customerNumber.html(client_id);
                $popupConfirmPayMessage.html("Your inserted amount is less than the minimum payment amount");
                break;
            case "client_id_with_due_bill_amount":
                $dueAmountValue.show();
                $eqvScValue.show();
                $("#content_bill_page").show();
                $customerNumbers.html(client_id);
                $customerNumber.html(client_id);
                $popupConfirmPayMessage.html(`You have to insert ${total_due_amount} LE. to complete the payment process correctly`);
                $eqvScValue.html(`${eqv_sc_value}<span style='font-size:20px'> EGP</span>`);
                $dueAmountValue.html(`${due_amount}<span style='font-size:20px'> EGP</span>`);
                break;
            case "service_orange_card_10":
                $purchaseAmountValue.show();
                $totalAmountValueField.hide();
                $customerNumber.html(`<span style='float:left; font-size:20px'>Orange Card standard prices</span><br />10, 15, 25, 50, 100<span style='font-size:20px'> EGP</span>`);
                $popupConfirmPayMessage.html("Your inserted amount is less than the minimum card amount 10 EGP");
                break;
            default:
                $customerNumber.html("Please check your input");
        }
    } else if (page_language === "ar") {
        switch (value) {
            case "only_client_id":
                $purchaseAmountValue.show();
                $serviceChargeValue.show();
                $totalAmountValueField.hide();
                $("#content_bill_page").hide();
                $customerNumbers.html(client_id);
                $customerNumber.html(client_id);
                $popupConfirmPayMessage.html("المبلغ المدخل أقل من الحد الأدنى لدفع");
                break;
            case "client_id_with_due_bill_amount":
                $dueAmountValue.show();
                $eqvScValue.show();
                $("#content_bill_page").show();
                $customerNumbers.html(client_id);
                $customerNumber.html(client_id);
                $popupConfirmPayMessage.html(`يجب عليك إدخال ${total_due_amount} ج.م ,لاتمام عملية الدفع بشكل صحيح`);
                $eqvScValue.html(`${eqv_sc_value}<span style='font-size:20px'> ج.م</span>`);
                $dueAmountValue.html(`${due_amount}<span style='font-size:20px'> ج.م</span>`);
                break;
            case "service_orange_card_10":
                $purchaseAmountValue.show();
                $totalAmountValueField.hide();
                $customerNumber.html(`<span style='float:right; font-size:20px'>كروت الشحن اورنج الاساسية </span><br />10, 15, 25, 50, 100<span style=' font-size:20px'> ج.م </span>`);
                $popupConfirmPayMessage.html("المبلغ المدخل أقل من الحد الأدنى 10 جنيهات");
                break;
            default:
                $customerNumber.html("الرجاء التحقق من المدخلات");
        }
    }
}

// Utility function
function is_Blank(input) {
    return (input != null && input != undefined && input.length === 0);
}

// Initialize the application
$(document).ready(function () {
    loadServicesConfig();
});