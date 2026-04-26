// ==============================
// AUTH CHECK
// ==============================
function checkAuth() {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "../index.html";
  }
}


// ==============================
// COMMON RESTOCK FUNCTION
// ==============================
function sendRestock(barcode, quantity) {
  fetch("http://127.0.0.1:8000/api/restock/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + localStorage.getItem("token")
    },
    body: JSON.stringify({ barcode, quantity })
  })
  .then(res => res.json())
  .then(data => {
    alert("✅ " + data.message + " (" + data.product + ")");
    console.log(data);
  })
  .catch(err => {
    console.error(err);
    alert("❌ Error updating stock");
  });
}


// ==============================
// MANUAL INPUT MODE
// ==============================
function submitManual() {
  const barcode = document.getElementById("manualBarcode").value;
  const quantity = document.getElementById("manualQty").value;

  if (!barcode || !quantity) {
    alert("Enter barcode and quantity");
    return;
  }

  sendRestock(barcode, quantity);
}


// ==============================
// MODE SWITCHING
// ==============================
function showManual() {
  document.getElementById("manualSection").style.display = "block";
  document.getElementById("scannerSection").style.display = "none";
  stopScanner();
}

function showScanner() {
  document.getElementById("manualSection").style.display = "none";
  document.getElementById("scannerSection").style.display = "block";
  startScanner();
}


// ==============================
// SCANNER (QuaggaJS)
// ==============================
let scannedCode = null;
let scannerRunning = false;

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
      console.error(err);
      alert("Camera error");
      return;
    }
    Quagga.start();
    scannerRunning = true;
  });

  Quagga.onDetected(onScanDetected);
}

function stopScanner() {
  if (scannerRunning) {
    Quagga.stop();
    scannerRunning = false;
    Quagga.offDetected(onScanDetected);
  }
}


// ==============================
// HANDLE SCAN RESULT
// ==============================
function onScanDetected(result) {
  scannedCode = result.codeResult.code;

  document.getElementById("barcode").innerText = scannedCode;

  console.log("Scanned:", scannedCode);

  // Optional: auto-stop after scan
  stopScanner();
}


// ==============================
// CONFIRM SCANNED RESTOCK
// ==============================
function submitScan() {
  if (!scannedCode) {
    alert("Scan a barcode first");
    return;
  }

  const quantity = document.getElementById("scanQty").value || 1;

  sendRestock(scannedCode, quantity);
}


// ==============================
// USB BARCODE SCANNER SUPPORT
// ==============================
let buffer = "";

document.addEventListener("keydown", function(e) {
  // Ignore typing in inputs
  if (document.activeElement.tagName === "INPUT") return;

  if (e.key === "Enter") {
    if (buffer.length > 3) {
      console.log("USB Scan:", buffer);
      sendRestock(buffer, 1);
    }
    buffer = "";
  } else {
    buffer += e.key;
  }
});


// ==============================
// AUTO RUN AUTH CHECK
// ==============================
checkAuth();