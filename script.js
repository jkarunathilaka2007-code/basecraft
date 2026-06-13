let currentDecimalValue = null;
let currentSourceBase = 10;
let rawInputValue = "";

const baseSelect = document.getElementById('baseSelect');
const numInput = document.getElementById('numInput');
const solveBtn = document.getElementById('solveBtn');
const resultsWrapper = document.getElementById('resultsWrapper');
const finalAnswer = document.getElementById('finalAnswer');
const stepBox = document.getElementById('stepBox');
const tabButtons = document.querySelectorAll('.tab-btn');

// --- REAL-TIME VALIDATION ENGINE (Real-time අකුරු සහ දිග පාලනය) ---
numInput.addEventListener('input', (e) => {
    let currentBase = parseInt(baseSelect.value);
    let value = e.target.value.toUpperCase();
    
    // Dropdown එක අනුව ගැලපෙන Regex සහ Max Length එක තෝරාගැනීම
    let allowedRegex;
    let maxLength;

    switch(currentBase) {
        case 10:
            allowedRegex = /[^0-9]/g; // 0-9 විතරයි
            maxLength = 6;            // උපරිම ඉලක්කම් 6
            break;
        case 2:
            allowedRegex = /[^0-1]/g; // 0 සහ 1 විතරයි
            maxLength = 15;           // උපරිම බිටු 15
            break;
        case 8:
            allowedRegex = /[^0-7]/g; // 0-7 විතරයි
            maxLength = 6;            // උපරිම ඉලක්කම් 6
            break;
        case 16:
            allowedRegex = /[^0-9A-F]/g; // 0-9 සහ A-F විතරයි
            maxLength = 5;               // උපරිම අකුරු/ඉලක්කම් 5
            break;
    }

    // වැරදි අකුරු ඇතුළත් කළ සැනින් ඒවා ඉවත් කිරීම
    value = value.replace(allowedRegex, '');

    // Max Length එක ඉක්මවා යා නොදීම
    if (value.length > maxLength) {
        value = value.substring(0, maxLength);
    }

    e.target.value = value;
});

// Dropdown එක මාරු කරද්දී කලින් Input එක ක්ලියර් කිරීම (පැටලෙන එක නතර වෙන්න)
baseSelect.addEventListener('change', () => {
    numInput.value = "";
    resultsWrapper.classList.add('hidden');
});


// --- SOLVE ACTION ---
solveBtn.addEventListener('click', () => {
    rawInputValue = numInput.value.trim().toUpperCase();
    currentSourceBase = parseInt(baseSelect.value);

    if (rawInputValue === "") {
        alert("කරුණාකර සංඛ්‍යාවක් ඇතුළත් කරන්න!");
        return;
    }

    // Double-check Validation (Sure වෙන්නම)
    let checkValue = parseInt(rawInputValue, currentSourceBase);
    if (isNaN(checkValue) || checkValue < 0) {
        alert("ඇතුලත් කල සංඛ්‍යාව තෝරාගත් පද්ධතියට ගැලපෙන්නේ නැත!");
        return;
    }

    currentDecimalValue = checkValue;
    resultsWrapper.classList.remove('hidden');
    const activeTab = document.querySelector('.tab-btn.active');
    updateOutput(parseInt(activeTab.getAttribute('data-target-base')));
});

// Tab Buttons Click Logic
tabButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        tabButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        const targetBase = parseInt(e.target.getAttribute('data-target-base'));
        updateOutput(targetBase);
    });
});

// Helper Function: තනි දිග Binary Grid එකක් සෑදීම (Right to Left Weights)
function generateSingleGridHtml(binaryStr, title) {
    let html = `<div class="visual-bit-wrapper">
                    <h4>${title}</h4>
                    <div class="visual-bit-grid">`;
    
    let len = binaryStr.length;
    for (let i = 0; i < len; i++) {
        let bit = binaryStr[i];
        let power = len - 1 - i; 
        let weight = Math.pow(2, power);
        
        html += `
            <div class="bit-column">
                <div class="bit-val-box ${bit === '1' ? 'active-bit' : ''}">${bit}</div>
                <div class="bit-weight-box">${weight}</div>
            </div>`;
    }
    html += `</div></div>`;
    return html;
}

// Helper Function: බිටු 3 හෝ 4 ගොඩවල් වෙන් කරන Grid එකක් සෑදීම (Right to Left Weights)
function generateGroupedGridHtml(binaryStr, bitCount, title) {
    let html = `<div class="visual-bit-wrapper">
                    <h4>${title}</h4>
                    <div class="split-groups-container">`;
    
    let groupWeights = bitCount === 3 ? [4, 2, 1] : [8, 4, 2, 1];
    
    let remainder = binaryStr.length % bitCount;
    if (remainder !== 0) {
        binaryStr = "0".repeat(bitCount - remainder) + binaryStr;
    }

    let chunksCount = binaryStr.length / bitCount;

    for (let i = 0; i < chunksCount; i++) {
        let chunk = binaryStr.substr(i * bitCount, bitCount);

        let chunkVal = 0;
        for(let j = 0; j < chunk.length; j++) {
            if(chunk[j] === '1') chunkVal += groupWeights[j];
        }
        let displayVal = chunkVal.toString(16).toUpperCase();

        html += `
            <div class="bit-split-card">
                <div class="card-header-val">${displayVal}</div>
                <div class="card-bits-row">`;
        for (let j = 0; j < chunk.length; j++) {
            let bit = chunk[j];
            let weight = groupWeights[j];
            html += `
                <div class="sub-bit-col">
                    <div class="sub-bit-val ${bit === '1' ? 'active-bit' : ''}">${bit}</div>
                    <div class="sub-bit-weight">${weight}</div>
                </div>`;
        }
        html += `</div></div>`;
    }
    html += `</div></div>`;
    return html;
}

// MAIN ENGINE: Output Router
function updateOutput(targetBase) {
    let finalAnsText = "";
    let htmlContent = "";
    
    let mainBinaryStr = currentDecimalValue.toString(2);

    // --- CASE 1: USER INPUT = DECIMAL ---
    if (currentSourceBase === 10) {
        if (targetBase === 2) {
            finalAnsText = mainBinaryStr;
            htmlContent += generateSingleGridHtml(mainBinaryStr, "Visual Bit Weight Grid (Decimal ➔ Binary)");
        } 
        else if (targetBase === 10) {
            finalAnsText = rawInputValue;
            htmlContent += `<p class="step-line">✓ Decimal එකක් සෘජුවම Decimal ලෙස පෙන්වීම: <strong>${rawInputValue}</strong></p>`;
        } 
        else if (targetBase === 8) {
            finalAnsText = currentDecimalValue.toString(8);
            htmlContent += generateSingleGridHtml(mainBinaryStr, "Visual Bit Weight Grid 1 (Total Binary)");
            htmlContent += generateGroupedGridHtml(mainBinaryStr, 3, "Visual Bit Weight Grid 2 (Split into 3 Bits)");
        } 
        else if (targetBase === 16) {
            finalAnsText = currentDecimalValue.toString(16).toUpperCase();
            htmlContent += generateSingleGridHtml(mainBinaryStr, "Visual Bit Weight Grid 1 (Total Binary)");
            htmlContent += generateGroupedGridHtml(mainBinaryStr, 4, "Visual Bit Weight Grid 2 (Split into 4 Bits)");
        }
    }

    // --- CASE 2: USER INPUT = BINARY ---
    else if (currentSourceBase === 2) {
        if (targetBase === 2) {
            finalAnsText = rawInputValue;
            htmlContent += `<p class="step-line">✓ ලබාදුන් Binary අගය එලෙසම පෙන්වීම: <strong>${rawInputValue}</strong></p>`;
        } 
        else if (targetBase === 10) {
            finalAnsText = currentDecimalValue.toString(10);
            htmlContent += generateSingleGridHtml(rawInputValue, "Visual Bit Weight Grid");
        } 
        else if (targetBase === 8) {
            finalAnsText = currentDecimalValue.toString(8);
            htmlContent += generateSingleGridHtml(rawInputValue, "Visual Bit Weight Grid 1");
            htmlContent += generateGroupedGridHtml(rawInputValue, 3, "Visual Bit Weight Grid 2 (3-Bit Clusters)");
        } 
        else if (targetBase === 16) {
            finalAnsText = currentDecimalValue.toString(16).toUpperCase();
            htmlContent += generateSingleGridHtml(rawInputValue, "Visual Bit Weight Grid 1");
            htmlContent += generateGroupedGridHtml(rawInputValue, 4, "Visual Bit Weight Grid 2 (4-Bit Clusters)");
        }
    }

    // --- CASE 3: USER INPUT = OCTAL ---
    else if (currentSourceBase === 8) {
        let totalBinary = "";
        for (let i = 0; i < rawInputValue.length; i++) {
            let val = parseInt(rawInputValue[i], 8);
            totalBinary += val.toString(2).padStart(3, '0');
        }
        totalBinary = parseInt(totalBinary, 2).toString(2);

        if (targetBase === 10) {
            finalAnsText = currentDecimalValue.toString(10);
            htmlContent += generateGroupedGridHtml(totalBinary, 3, "Visual Bit Weight Grid 1 (Octal Individual Digits to 3-Bits)");
            htmlContent += generateSingleGridHtml(totalBinary, "Visual Bit Weight Grid 2 (Combined Full Binary)");
        } 
        else if (targetBase === 2) {
            finalAnsText = totalBinary;
            htmlContent += generateGroupedGridHtml(totalBinary, 3, "Visual Bit Weight Grid 1 (Octal Individual Digits to 3-Bits)");
            htmlContent += generateSingleGridHtml(totalBinary, "Visual Bit Weight Grid 2 (Combined Full Binary as Final Result)");
        } 
        else if (targetBase === 8) {
            finalAnsText = rawInputValue;
            htmlContent += `<p class="step-line">✓ ලබාදුන් Octal අගය එලෙසම පෙන්වීම: <strong>${rawInputValue}</strong></p>`;
        } 
        else if (targetBase === 16) {
            finalAnsText = currentDecimalValue.toString(16).toUpperCase();
            htmlContent += generateGroupedGridHtml(totalBinary, 3, "Visual Bit Weight Grid 1 (Octal Digits to 3-Bits)");
            htmlContent += generateSingleGridHtml(totalBinary, "Visual Bit Weight Grid 2 (Combined Full Binary)");
            htmlContent += generateGroupedGridHtml(totalBinary, 4, "Visual Bit Weight Grid 3 (Regrouped into 4-Bits for Hex)");
        }
    }

    // --- CASE 4: USER INPUT = HEXADECIMAL ---
    else if (currentSourceBase === 16) {
        let totalBinary = "";
        for (let i = 0; i < rawInputValue.length; i++) {
            let val = parseInt(rawInputValue[i], 16);
            totalBinary += val.toString(2).padStart(4, '0');
        }
        totalBinary = parseInt(totalBinary, 2).toString(2);

        if (targetBase === 10) {
            finalAnsText = currentDecimalValue.toString(10);
            htmlContent += generateGroupedGridHtml(totalBinary, 4, "Visual Bit Weight Grid 1 (Hex Individual Digits to 4-Bits)");
            htmlContent += generateSingleGridHtml(totalBinary, "Visual Bit Weight Grid 2 (Combined Full Binary)");
        } 
        else if (targetBase === 2) {
            finalAnsText = totalBinary;
            htmlContent += generateGroupedGridHtml(totalBinary, 4, "Visual Bit Weight Grid 1 (Hex Individual Digits to 4-Bits)");
            htmlContent += generateSingleGridHtml(totalBinary, "Visual Bit Weight Grid 2 (Combined Full Binary as Final Result)");
        } 
        else if (targetBase === 8) {
            finalAnsText = currentDecimalValue.toString(8);
            htmlContent += generateGroupedGridHtml(totalBinary, 4, "Visual Bit Weight Grid 1 (Hex Digits to 4-Bits)");
            htmlContent += generateSingleGridHtml(totalBinary, "Visual Bit Weight Grid 2 (Combined Full Binary)");
            htmlContent += generateGroupedGridHtml(totalBinary, 3, "Visual Bit Weight Grid 3 (Regrouped into 3-Bits for Octal)");
        } 
        else if (targetBase === 16) {
            finalAnsText = rawInputValue;
            htmlContent += `<p class="step-line">✓ ලබාදුන් Hexadecimal අගය එලෙසම පෙන්වීම: <strong>${rawInputValue}</strong></p>`;
        }
    }

    finalAnswer.innerHTML = `<span class="ans-text">${finalAnsText}</span> <small><sub>Base ${targetBase}</sub></small>`;
    stepBox.innerHTML = htmlContent;
}