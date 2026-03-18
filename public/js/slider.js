const slidesContainer = document.querySelector(".slides");
const slides = document.querySelectorAll(".slide");
const indicators = document.querySelectorAll(".indicators span");

let currentIndex = 0;
const totalSlides = slides.length;
const slideWidth = slides[0].offsetWidth;

function goToSlide(index) {
    slidesContainer.style.transform = `translateX(-${slideWidth * index}px)`;
    indicators.forEach((dot, i) => dot.classList.toggle("active", i === index));
}

function nextSlide() {
    currentIndex = (currentIndex + 1) % totalSlides;
    goToSlide(currentIndex);
}

indicators.forEach((dot, index) => {
    dot.addEventListener("click", () => {
        currentIndex = index;
        goToSlide(currentIndex);
    });
});

let slideInterval = setInterval(nextSlide, 4000);

window.addEvent
