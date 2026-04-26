let scannerRunning = false;
let scannedCode = null;

// =====================
// MODE SWITCH
// =====================
function showScanner() {
  document.getElementById("scannerSection").style.display = "block";
  document.getElementById("manualSection").style.display = "none";
  startScanner();
}

function showManual() {
  document.getElementById("scannerSection").style.display = "none";
  document.getElementById("manualSection").style.display = "block";
  stopScanner();
}


// =====================
// START SCANNER
// =====================
function startScanner() {
  if (scannerRunning) return;

  Quagga.init({
    inputStream: {
      type: "LiveStream",
      target: document.querySelector("#scanner-container"),
      constraints: {
        facingMode: "environment"
      }
    },
    decoder: {
      readers: ["code_128_reader", "ean_reader", "ean_8_reader"]
    }
  }, function(err) {
    if (err) {
      console.log(err);
      return;
    }

    Quagga.start();
    scannerRunning = true;
  });

  Quagga.onDetected(function(result) {
    scannedCode = result.codeResult.code;
    document.getElementById("barcode").innerText = scannedCode;

    stopScanner();
    fetchProduct(scannedCode);
  });
}


// =====================
// STOP SCANNER
// =====================
function stopScanner() {
  if (scannerRunning) {
    Quagga.stop();
    scannerRunning = false;
  }
}


// =====================
// FETCH PRODUCT AFTER SCAN
// =====================
function fetchProduct(barcode) {
  fetch("http://127.0.0.1:8000/api/product-by-barcode/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + localStorage.getItem("token")
    },
    body: JSON.stringify({ barcode })
  })
  .then(res => res.json())
  .then(data => {

    if (data.error) {
      alert("Product not found");
      return;
    }

    document.getElementById("productInfo").style.display = "block";

    document.getElementById("pName").innerText = data.name;
    document.getElementById("pStock").innerText = data.stock;
    document.getElementById("pExpiry").innerText = data.expiry_date;
  });
}


// =====================
// SCAN RESTOCK
// =====================
function submitScan() {
  fetch("http://127.0.0.1:8000/api/restock/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + localStorage.getItem("token")
    },
    body: JSON.stringify({
      barcode: scannedCode,
      quantity: document.getElementById("scanQty").value
    })
  })
  .then(res => res.json())
  .then(data => {
    alert("Restocked: " + data.product);
    fetchProduct(scannedCode);
  });
}


// =====================
// MANUAL RESTOCK
// =====================
function submitManual() {
  fetch("http://127.0.0.1:8000/api/restock/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + localStorage.getItem("token")
    },
    body: JSON.stringify({
      barcode: document.getElementById("manualBarcode").value,
      quantity: document.getElementById("manualQty").value
    })
  })
  .then(res => res.json())
  .then(data => {
    alert("Stock updated: " + data.product);
  });
}