const buttonWriteOur = document.querySelector('#writeOur');
const popUp = document.querySelector('#popUp');
const popUpExit = document.querySelector('#popUpExit');
const body = document.querySelector('body');
const buttonsUslugi = document.querySelectorAll('.uslugi-right__button');

const mobileMenu = document.querySelector('#mobileMenu');
const burgerButton = document.querySelector('#burgerButton');

burgerButton.addEventListener('click', () => {
    mobileMenu.classList.toggle('display');
})

const hrefs = mobileMenu.querySelectorAll('a');

hrefs.forEach((e) => {
    e.addEventListener('click', ()=> {
        mobileMenu.classList.remove('display');
    })
})


function closeWindow() {
    popUp.classList.add('hidden-pop');
}

function closeAnimation1() {
    popUp.classList.remove('pop-up-animation-go');
}

function closeAnimation2() {
    popUp.classList.remove('pop-up-animation-out');
}

buttonsUslugi.forEach((e, index) => {
    if (index != 3) {
        e.addEventListener('click', () => {
            popUp.classList.remove('hidden-pop');
            // popUp.classList.add('pop-up-animation-go');
            body.classList.add('overflow');
            // setInterval(closeAnimation1, 1000);
        })
    }
})

buttonWriteOur.addEventListener('click', () => {
    popUp.classList.remove('hidden-pop');
    // popUp.classList.add('pop-up-animation-go');
    body.classList.add('overflow');
    // setInterval(closeAnimation1, 1000);
});

popUpExit.addEventListener('click', () => {
    // popUp.classList.add('pop-up-animation-out');
    // setInterval(closeAnimation2, 1000);
    popUp.classList.add('hidden-pop');
    body.classList.remove('overflow');
    
})


