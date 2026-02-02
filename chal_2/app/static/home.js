function handlesetSaynLnkClick(e) {
    const saynForm = document.querySelector('#saynForm');
    const setSaynLnk = document.querySelector('#setSaynLnk');
    const sayn = document.querySelector('#sayn');
    saynForm.classList.remove('d-none')
    setSaynLnk.classList.add('d-none');
    sayn.classList.add('d-none');
}

function cancelBtnClick(e) {
    const saynForm = document.querySelector('#saynForm');
    const setSaynLnk = document.querySelector('#setSaynLnk');
    const sayn = document.querySelector('#sayn');
    saynForm.classList.add('d-none')
    setSaynLnk.classList.remove('d-none');
    sayn.classList.remove('d-none');
}

function getSayn() {
    fetch('/sayn').then(r => r.json()).then((t) => {
        const sayn = document.querySelector('#sayn');
        const saynTxtArea = document.querySelector('#saynTxtArea');
        sayn.innerText = t.sayn || 'You haven\'t set your sayn yet.';
        saynTxtArea.placeholder = t.sayn || 'Type your sayn here.';
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const setSaynLnk = document.querySelector('#setSaynLnk');
    const cancelBtn = document.querySelector('#cancelBtn');

    setSaynLnk.addEventListener('click', handlesetSaynLnkClick);
    cancelBtn.addEventListener('click', cancelBtnClick);

    getSayn();
});
