document.addEventListener('DOMContentLoaded', () => {
    let msg = window.location.hash.replace('#', '')
    msg = decodeURIComponent(msg);
    if (!msg) {
        return;
    }

    const myToast = document.getElementById('myToast')
    const toastObj = bootstrap.Toast.getOrCreateInstance(myToast);
    const myToastText = document.getElementById('myToastText');
    
    myToastText.innerText = msg;
    toastObj.show()
});