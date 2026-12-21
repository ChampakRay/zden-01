import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import heroLogo from "../assets/hero.png";

import tshirtImage from "../assets/home/tshirt.webp";
import mugImage from "../assets/home/mug.jpg";
import pillowImage from "../assets/home/pillow.png";

import bottlesImage from "../assets/home/bottles.jpg";
import sauceImage from "../assets/home/sauce.jpg";
import purpleFrameImage from "../assets/home/purple-frame.jpg";
import floralFrameImage from "../assets/home/floral-frame.jpg";
import goldFrameImage from "../assets/home/gold-frame.jpg";
import coffeeImage from "../assets/home/coffee.jpg";
import cartoonMugImage from "../assets/home/cartoon-mug.jpg";
import dressImage from "../assets/home/dress.jpg";

const galleryItems = [
    {
        title: "Colorful Bottles",
        prompt:
            "A collection of colorful premium bottles with modern abstract packaging design.",
        className: "item-large",
        image: bottlesImage,
    },
    {
        title: "Artistic Sauce",
        prompt:
            "A beautifully designed sauce bottle with bold illustrated packaging and studio lighting.",
        className: "item-tall",
        image: sauceImage,
    },
    {
        title: "Modern Frame",
        prompt:
            "A vibrant decorative photo frame displayed against a bold purple and yellow backdrop.",
        className: "item-medium",
        image: purpleFrameImage,
    },
    {
        title: "Floral Frame",
        prompt:
            "A delicate wooden photo frame decorated with fresh flowers and natural botanical elements.",
        className: "item-small",
        image: floralFrameImage,
    },
    {
        title: "Luxury Frame",
        prompt:
            "An ornate golden photo frame presented in an elegant luxury-inspired composition.",
        className: "item-wide",
        image: goldFrameImage,
    },
    {
        title: "Cinematic Coffee",
        prompt:
            "A dark cinematic coffee scene with rich steam rising dramatically from an elegant cup.",
        className: "item-medium",
        image: coffeeImage,
    },
    {
        title: "Happy Mug",
        prompt:
            "A playful product concept featuring a cheerful cartoon-style coffee mug in a warm setting.",
        className: "item-small",
        image: cartoonMugImage,
    },
    {
        title: "Cultural Fashion",
        prompt:
            "An elegant patterned dress showcasing intricate textile details and cultural-inspired design.",
        className: "item-tall",
        image: dressImage,
    },
];

function Home() {
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoaded(true);
        }, 80);

        return () => {
            clearTimeout(timer);
        };
    }, []);

    return (
        <div className={`home-page ${loaded ? "page-loaded" : ""}`}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

                .home-page {
                    --primary: #4F39F6;
                    --primary-hover: #4338CA;
                    --dark: #0F0F17;
                    --white: #FFFFFF;
                    --accent: #F6399F;

                    min-height: 100vh;
                    background: var(--dark);
                    color: var(--white);
                    font-family: "Inter", Arial, sans-serif;
                    overflow-x: hidden;
                }

                .home-page *,
                .home-page *::before,
                .home-page *::after {
                    box-sizing: border-box;
                }

                .home-page a {
                    color: inherit;
                    text-decoration: none;
                }

                /* =========================
                   BACKGROUND
                ========================= */

                .home-background {
                    position: fixed;
                    inset: 0;
                    pointer-events: none;
                    z-index: 0;
                    overflow: hidden;
                }

                .background-glow {
                    position: absolute;
                    width: 600px;
                    height: 600px;
                    border-radius: 50%;
                    filter: blur(130px);
                    opacity: 0.13;
                }

                .background-glow-one {
                    top: -300px;
                    left: -180px;
                    background: var(--primary);
                }

                .background-glow-two {
                    top: 500px;
                    right: -350px;
                    background: var(--accent);
                }

                .background-grid {
                    position: absolute;
                    inset: 0;
                    opacity: 0.035;

                    background-image:
                        linear-gradient(
                            rgba(255, 255, 255, 0.7) 1px,
                            transparent 1px
                        ),
                        linear-gradient(
                            90deg,
                            rgba(255, 255, 255, 0.7) 1px,
                            transparent 1px
                        );

                    background-size: 70px 70px;
                }

                /* =========================
                   HEADER
                ========================= */

                .home-header {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;

                    height: 76px;
                    z-index: 100;

                    display: flex;
                    align-items: center;
                    justify-content: space-between;

                    padding: 0 5%;

                    border-bottom: 1px solid rgba(255, 255, 255, 0.07);

                    background: rgba(15, 15, 23, 0.78);

                    backdrop-filter: blur(18px);
                    -webkit-backdrop-filter: blur(18px);
                }

                .brand {
                    display: flex;
                    align-items: center;
                    gap: 9px;

                    font-size: 17px;
                    font-weight: 700;
                    letter-spacing: -0.035em;

                    white-space: nowrap;
                }

                .brand-mark {
                    width: 34px;
                    height: 36px;

                    display: flex;
                    align-items: center;
                    justify-content: center;

                    flex-shrink: 0;
                }

                .brand-mark img {
                    width: 34px;
                    height: 36px;

                    display: block;

                    object-fit: contain;
                }

                .brand-name span {
                    color: #aaa8b9;
                    font-weight: 500;
                }

                .home-nav {
                    display: flex;
                    align-items: center;
                    gap: 30px;
                }

                .nav-link {
                    color: #a8a6b5;
                    font-size: 13px;
                    font-weight: 500;

                    transition: color 180ms ease;
                }

                .nav-link:hover {
                    color: #ffffff;
                }

                .header-actions {
                    display: flex;
                    align-items: center;
                    gap: 17px;
                }

                .login-link {
                    color: #c5c3ce;
                    font-size: 13px;
                    font-weight: 500;

                    transition: color 180ms ease;
                }

                .login-link:hover {
                    color: #ffffff;
                }

                .signup-button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;

                    padding: 10px 17px;

                    border-radius: 9px;

                    background: var(--primary);
                    color: #ffffff !important;

                    font-size: 13px;
                    font-weight: 600;

                    box-shadow:
                        0 8px 24px rgba(79, 57, 246, 0.22);

                    transition: 180ms ease;
                }

                .signup-button:hover {
                    background: var(--primary-hover);
                    transform: translateY(-1px);
                }

                /* =========================
                   MAIN
                ========================= */

                .home-main {
                    position: relative;
                    z-index: 1;
                }

                /* =========================
                   HERO
                ========================= */

                .hero-section {
                    min-height: 690px;

                    padding: 140px 5% 80px;

                    max-width: 1400px;
                    margin: 0 auto;

                    display: grid;

                    grid-template-columns:
                        minmax(0, 1fr)
                        minmax(400px, 1fr);

                    align-items: center;

                    gap: 70px;
                }

                .hero-copy {
                    max-width: 620px;

                    opacity: 0;

                    transform: translateY(25px);

                    transition: 700ms ease;
                }

                .page-loaded .hero-copy {
                    opacity: 1;
                    transform: translateY(0);
                }

                .eyebrow {
                    display: inline-flex;
                    align-items: center;

                    gap: 8px;

                    padding: 7px 11px;

                    border: 1px solid rgba(255, 255, 255, 0.1);

                    border-radius: 999px;

                    background: rgba(255, 255, 255, 0.035);

                    color: #bbb9c6;

                    font-size: 11px;
                    font-weight: 600;

                    margin-bottom: 22px;
                }

                .eyebrow-dot {
                    width: 6px;
                    height: 6px;

                    border-radius: 50%;

                    background: var(--accent);

                    box-shadow:
                        0 0 10px rgba(246, 57, 159, 0.8);
                }

                .hero-title {
                    margin: 0;

                    font-size: clamp(48px, 5.6vw, 76px);

                    line-height: 0.98;

                    letter-spacing: -0.065em;

                    font-weight: 800;
                }

                .hero-title-gradient {
                    background:
                        linear-gradient(
                            100deg,
                            #ffffff 0%,
                            #ffffff 35%,
                            #b9adff 68%,
                            #f36db9 100%
                        );

                    -webkit-background-clip: text;
                    background-clip: text;

                    color: transparent;
                }

                .hero-description {
                    max-width: 520px;

                    margin: 26px 0 31px;

                    color: #aaa8b7;

                    font-size: 15px;

                    line-height: 1.75;
                }

                .hero-actions {
                    display: flex;
                    align-items: center;

                    gap: 14px;

                    flex-wrap: wrap;
                }

                .primary-button,
                .secondary-button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;

                    min-height: 48px;

                    border-radius: 10px;

                    font-size: 13px;

                    font-weight: 600;
                }

                .primary-button {
                    gap: 9px;

                    padding: 0 21px;

                    background: var(--primary);

                    color: #ffffff !important;

                    box-shadow:
                        0 12px 30px rgba(79, 57, 246, 0.25);

                    transition: 180ms ease;
                }

                .primary-button:hover {
                    background: var(--primary-hover);

                    transform: translateY(-2px);
                }

                .secondary-button {
                    padding: 0 20px;

                    border: 1px solid rgba(255, 255, 255, 0.12);

                    background: rgba(255, 255, 255, 0.025);

                    color: #d1cfda !important;

                    transition: 180ms ease;
                }

                .secondary-button:hover {
                    background: rgba(255, 255, 255, 0.06);

                    border-color: rgba(255, 255, 255, 0.2);
                }

                .hero-note {
                    margin-top: 18px;

                    color: #676575;

                    font-size: 11px;
                }

                /* =========================
                   HERO PHOTOS
                ========================= */

                .hero-visual {
                    position: relative;

                    min-height: 470px;

                    display: flex;
                    align-items: center;
                    justify-content: center;

                    opacity: 0;

                    transform: translateY(30px);

                    transition: 900ms ease 100ms;
                }

                .page-loaded .hero-visual {
                    opacity: 1;
                    transform: translateY(0);
                }

                .hero-visual::before {
                    content: "";

                    position: absolute;

                    width: 330px;
                    height: 330px;

                    border-radius: 50%;

                    background: var(--primary);

                    opacity: 0.15;

                    filter: blur(100px);
                }

                .hero-stack {
                    position: relative;

                    width: 410px;
                    height: 390px;
                }

                .hero-photo {
                    position: absolute;

                    overflow: hidden;

                    border-radius: 24px;

                    border:
                        1px solid rgba(255, 255, 255, 0.16);

                    background: #181820;

                    box-shadow:
                        0 35px 70px rgba(0, 0, 0, 0.35);

                    transition:
                        transform 350ms ease,
                        box-shadow 350ms ease;
                }

                .hero-photo::after {
                    content: "";

                    position: absolute;

                    inset: 0;

                    pointer-events: none;

                    background:
                        linear-gradient(
                            180deg,
                            rgba(15, 15, 23, 0.02),
                            rgba(15, 15, 23, 0.18)
                        );
                }

                .hero-photo img {
                    width: 100%;
                    height: 100%;

                    display: block;

                    object-fit: cover;
                }

                .hero-photo-one {
                    width: 220px;
                    height: 220px;

                    left: 15px;
                    top: 55px;

                    transform: rotate(-14deg);
                }

                .hero-photo-one img {
                    object-fit: contain;
                    background: #000000;
                }

                .hero-photo-two {
                    width: 190px;
                    height: 245px;

                    right: 20px;
                    top: 20px;

                    transform: rotate(12deg);
                }

                .hero-photo-two img {
                    object-position: center;
                }

                .hero-photo-three {
                    width: 210px;
                    height: 180px;

                    left: 100px;
                    bottom: 5px;

                    transform: rotate(8deg);
                }

                .hero-photo-three img {
                    object-position: center;
                }

                /* =========================
                   FLOATING CHIPS
                ========================= */

                .floating-chip {
                    position: absolute;

                    z-index: 4;

                    display: flex;
                    align-items: center;

                    gap: 8px;

                    padding: 9px 12px;

                    border:
                        1px solid rgba(255, 255, 255, 0.11);

                    border-radius: 10px;

                    background:
                        rgba(16, 16, 24, 0.78);

                    box-shadow:
                        0 15px 40px rgba(0, 0, 0, 0.25);

                    backdrop-filter: blur(15px);

                    color: #d8d6df;

                    font-size: 10px;
                }

                .floating-chip-one {
                    left: 0;
                    top: 95px;
                }

                .floating-chip-two {
                    right: 0;
                    bottom: 85px;
                }

                .chip-dot {
                    width: 7px;
                    height: 7px;

                    border-radius: 50%;

                    background: var(--accent);

                    box-shadow:
                        0 0 10px rgba(246, 57, 159, 0.8);
                }

                /* =========================
                   GALLERY
                ========================= */

                .section {
                    max-width: 1400px;

                    margin: 0 auto;

                    padding: 80px 5%;
                }

                .section-heading {
                    display: flex;

                    align-items: flex-end;

                    justify-content: space-between;

                    gap: 30px;

                    margin-bottom: 28px;
                }

                .section-label {
                    margin: 0 0 9px;

                    color: #716e80;

                    text-transform: uppercase;

                    letter-spacing: 0.12em;

                    font-size: 10px;

                    font-weight: 700;
                }

                .section-title {
                    margin: 0;

                    font-size: clamp(28px, 3.2vw, 43px);

                    line-height: 1.05;

                    letter-spacing: -0.05em;

                    font-weight: 750;
                }

                .section-description {
                    max-width: 370px;

                    margin: 0;

                    color: #777585;

                    font-size: 12px;

                    line-height: 1.7;
                }

                .gallery-grid {
                    display: grid;

                    grid-template-columns: repeat(12, 1fr);

                    grid-auto-rows: 115px;

                    gap: 12px;
                }

                .gallery-card {
                    position: relative;

                    overflow: hidden;

                    min-height: 115px;

                    border:
                        1px solid rgba(255, 255, 255, 0.08);

                    border-radius: 13px;

                    background: #181820;

                    cursor: pointer;

                    opacity: 0;

                    transform: translateY(15px);

                    animation:
                        gallery-in 650ms ease forwards;

                    outline: none;
                }

                .gallery-card:nth-child(1) {
                    animation-delay: 80ms;
                }

                .gallery-card:nth-child(2) {
                    animation-delay: 140ms;
                }

                .gallery-card:nth-child(3) {
                    animation-delay: 200ms;
                }

                .gallery-card:nth-child(4) {
                    animation-delay: 260ms;
                }

                .gallery-card:nth-child(5) {
                    animation-delay: 320ms;
                }

                .gallery-card:nth-child(6) {
                    animation-delay: 380ms;
                }

                .gallery-card:nth-child(7) {
                    animation-delay: 440ms;
                }

                .gallery-card:nth-child(8) {
                    animation-delay: 500ms;
                }

                @keyframes gallery-in {
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .item-large {
                    grid-column: span 5;
                    grid-row: span 4;
                }

                .item-tall {
                    grid-column: span 3;
                    grid-row: span 5;
                }

                .item-medium {
                    grid-column: span 4;
                    grid-row: span 3;
                }

                .item-small {
                    grid-column: span 3;
                    grid-row: span 3;
                }

                .item-wide {
                    grid-column: span 6;
                    grid-row: span 3;
                }

                /* =========================
                   GALLERY PHOTOS
                ========================= */

                .gallery-art {
                    position: absolute;

                    inset: 0;

                    overflow: hidden;

                    transition:
                        transform 500ms ease;
                }

                .gallery-card:hover .gallery-art,
                .gallery-card:focus .gallery-art {
                    transform: scale(1.06);
                }

                .gallery-art img {
                    width: 100%;
                    height: 100%;

                    display: block;

                    object-fit: cover;

                    transition:
                        transform 500ms ease;
                }

                .gallery-card:hover .gallery-art img,
                .gallery-card:focus .gallery-art img {
                    transform: scale(1.04);
                }

                .gallery-art::after {
                    content: "";

                    position: absolute;

                    inset: 0;

                    pointer-events: none;

                    background:
                        linear-gradient(
                            to top,
                            rgba(8, 8, 13, 0.78),
                            rgba(8, 8, 13, 0.05) 65%,
                            transparent
                        );
                }

                .gallery-overlay {
                    position: absolute;

                    inset: 0;

                    z-index: 2;

                    display: flex;

                    flex-direction: column;

                    justify-content: flex-end;

                    padding: 18px;

                    background:
                        linear-gradient(
                            to top,
                            rgba(8, 8, 13, 0.9),
                            rgba(8, 8, 13, 0.12) 55%,
                            transparent
                        );

                    opacity: 0;

                    transition: opacity 250ms ease;
                }

                .gallery-card:hover .gallery-overlay,
                .gallery-card:focus .gallery-overlay {
                    opacity: 1;
                }

                .gallery-title {
                    margin: 0 0 6px;

                    color: #ffffff;

                    font-size: 13px;

                    font-weight: 650;
                }

                .gallery-prompt {
                    margin: 0;

                    color: #aaa8b7;

                    font-size: 10px;

                    line-height: 1.55;
                }

                /* =========================
                   CTA
                ========================= */

                .cta-section {
                    padding: 95px 5%;
                }

                .cta-card {
                    position: relative;

                    max-width: 1310px;

                    min-height: 330px;

                    margin: 0 auto;

                    overflow: hidden;

                    border-radius: 24px;

                    border:
                        1px solid rgba(255, 255, 255, 0.1);

                    background:
                        radial-gradient(
                            circle at 18% 40%,
                            rgba(246, 57, 159, 0.28),
                            transparent 25%
                        ),
                        radial-gradient(
                            circle at 82% 60%,
                            rgba(79, 57, 246, 0.42),
                            transparent 38%
                        ),
                        linear-gradient(
                            120deg,
                            #211b47,
                            #151526 58%,
                            #211331
                        );

                    display: flex;

                    align-items: center;
                    justify-content: center;

                    text-align: center;

                    padding: 55px 25px;
                }

                .cta-card::before {
                    content: "";

                    position: absolute;

                    inset: 0;

                    background-image:
                        linear-gradient(
                            rgba(255, 255, 255, 0.05) 1px,
                            transparent 1px
                        ),
                        linear-gradient(
                            90deg,
                            rgba(255, 255, 255, 0.05) 1px,
                            transparent 1px
                        );

                    background-size: 42px 42px;

                    opacity: 0.25;
                }

                .cta-content {
                    position: relative;

                    z-index: 1;

                    max-width: 690px;
                }

                .cta-title {
                    margin: 0;

                    color: #ffffff;

                    font-size: clamp(35px, 5vw, 58px);

                    line-height: 1;

                    letter-spacing: -0.06em;

                    font-weight: 800;
                }

                .cta-description {
                    margin: 17px auto 25px;

                    max-width: 500px;

                    color: #aaa7b7;

                    font-size: 13px;

                    line-height: 1.7;
                }

                .cta-button {
                    display: inline-flex;

                    align-items: center;
                    justify-content: center;

                    gap: 8px;

                    min-height: 49px;

                    padding: 0 24px;

                    border-radius: 10px;

                    background: #ffffff;

                    color: #0F0F17 !important;

                    font-size: 13px;

                    font-weight: 700;

                    transition: 180ms ease;
                }

                .cta-button:hover {
                    transform: translateY(-2px);

                    box-shadow:
                        0 14px 35px rgba(0, 0, 0, 0.3);
                }

                /* =========================
                   FOOTER
                ========================= */

                .home-footer {
                    max-width: 1400px;

                    margin: 0 auto;

                    padding: 30px 5% 35px;

                    border-top:
                        1px solid rgba(255, 255, 255, 0.07);

                    display: flex;

                    align-items: center;

                    justify-content: space-between;

                    gap: 25px;
                }

                .footer-brand {
                    color: #747181;

                    font-size: 11px;
                }

                .footer-links {
                    display: flex;

                    align-items: center;

                    gap: 23px;
                }

                .footer-link {
                    color: #676575 !important;

                    font-size: 11px;

                    transition: color 180ms ease;
                }

                .footer-link:hover {
                    color: #aaa8b7 !important;
                }

                .footer-copy {
                    color: #555361;

                    font-size: 10px;
                }

                /* =========================
                   RESPONSIVE
                ========================= */

                @media (max-width: 1050px) {
                    .hero-section {
                        grid-template-columns: 1fr;

                        gap: 45px;

                        padding-top: 125px;
                    }

                    .hero-copy {
                        max-width: 720px;
                    }

                    .hero-visual {
                        max-width: 650px;

                        width: 100%;

                        margin: 0 auto;
                    }
                }

                @media (max-width: 760px) {
                    .home-header {
                        height: 68px;

                        padding: 0 20px;
                    }

                    .home-nav {
                        display: none;
                    }

                    .login-link {
                        display: none;
                    }

                    .brand {
                        font-size: 15px;
                    }

                    .brand-mark {
                        width: 31px;
                        height: 33px;
                    }

                    .brand-mark img {
                        width: 31px;
                        height: 33px;
                    }

                    .signup-button {
                        padding: 9px 13px;

                        font-size: 12px;
                    }

                    .hero-section {
                        min-height: auto;

                        padding: 110px 20px 60px;
                    }

                    .hero-title {
                        font-size: clamp(43px, 13vw, 65px);
                    }

                    .hero-description {
                        font-size: 14px;
                    }

                    .hero-visual {
                        min-height: 390px;
                    }

                    .hero-stack {
                        transform: scale(0.82);
                    }

                    .floating-chip-one {
                        left: 0;

                        top: 60px;
                    }

                    .floating-chip-two {
                        right: 0;

                        bottom: 55px;
                    }

                    .section {
                        padding: 60px 20px;
                    }

                    .section-heading {
                        display: block;
                    }

                    .section-description {
                        margin-top: 13px;
                    }

                    .gallery-grid {
                        grid-template-columns: repeat(2, 1fr);

                        grid-auto-rows: 145px;

                        gap: 8px;
                    }

                    .item-large,
                    .item-tall,
                    .item-medium,
                    .item-small,
                    .item-wide {
                        grid-column: span 1;

                        grid-row: span 2;
                    }

                    .gallery-card:nth-child(1),
                    .gallery-card:nth-child(5) {
                        grid-column: span 2;

                        grid-row: span 2;
                    }

                    .gallery-overlay {
                        opacity: 1;

                        padding: 13px;
                    }

                    .gallery-title {
                        font-size: 11px;
                    }

                    .gallery-prompt {
                        display: none;
                    }

                    .cta-section {
                        padding: 55px 20px;
                    }

                    .cta-card {
                        min-height: 300px;

                        border-radius: 18px;
                    }

                    .home-footer {
                        padding: 27px 20px 30px;

                        flex-direction: column;

                        align-items: flex-start;
                    }

                    .footer-links {
                        gap: 17px;

                        flex-wrap: wrap;
                    }
                }

                @media (max-width: 430px) {
                    .hero-actions {
                        flex-direction: column;

                        align-items: stretch;
                    }

                    .primary-button,
                    .secondary-button {
                        width: 100%;
                    }

                    .hero-visual {
                        min-height: 320px;
                    }

                    .hero-stack {
                        transform: scale(0.7);
                    }

                    .cta-title {
                        font-size: 35px;
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .home-page *,
                    .home-page *::before,
                    .home-page *::after {
                        animation-duration: 0.01ms !important;

                        animation-iteration-count: 1 !important;

                        transition-duration: 0.01ms !important;
                    }
                }
            `}</style>

            {/* =========================
                BACKGROUND
            ========================= */}

            <div className="home-background">
                <div className="background-glow background-glow-one"></div>
                <div className="background-glow background-glow-two"></div>
                <div className="background-grid"></div>
            </div>

            {/* =========================
                HEADER
            ========================= */}

            <header className="home-header">
                <Link to="/" className="brand">
                    <div className="brand-mark">
                        <img
                            src={heroLogo}
                            alt="AI Product Studio"
                        />
                    </div>

                    <div className="brand-name">
                        AI Product <span>Studio</span>
                    </div>
                </Link>

                <nav className="home-nav">
                    <a href="#gallery" className="nav-link">
                        Explore
                    </a>

                    <Link to="/pricing" className="nav-link">
                        Pricing
                    </Link>

                    <Link to="/login" className="nav-link">
                        Log in
                    </Link>
                </nav>

                <div className="header-actions">
                    <Link to="/login" className="login-link">
                        Log in
                    </Link>

                    <Link to="/register" className="signup-button">
                        Sign Up Free
                    </Link>
                </div>
            </header>

            {/* =========================
                MAIN
            ========================= */}

            <main className="home-main">

                {/* =========================
                    HERO
                ========================= */}

                <section className="hero-section">
                    <div className="hero-copy">
                        <div className="eyebrow">
                            <span className="eyebrow-dot"></span>
                            AI-powered product imagery
                        </div>

                        <h1 className="hero-title">
                            Turn ideas into
                            <br />

                            <span className="hero-title-gradient">
                                product images.
                            </span>
                        </h1>

                        <p className="hero-description">
                            Create polished, studio-quality product visuals
                            from a simple prompt. Start with an idea, add a
                            reference image, and let AI build the scene.
                        </p>

                        <div className="hero-actions">
                            <Link
                                to="/register"
                                className="primary-button"
                            >
                                Generate your first image
                                <span>→</span>
                            </Link>

                            <a
                                href="#gallery"
                                className="secondary-button"
                            >
                                Explore creations
                            </a>
                        </div>

                        <div className="hero-note">
                            No design experience required.
                        </div>
                    </div>

                    {/* Three product photos */}

                    <div className="hero-visual">
                        <div className="floating-chip floating-chip-one">
                            <span className="chip-dot"></span>
                            Generating visual...
                        </div>

                        <div className="hero-stack">
                            <div className="hero-photo hero-photo-one">
                                <img
                                    src={tshirtImage}
                                    alt="AI generated T-shirt product"
                                />
                            </div>

                            <div className="hero-photo hero-photo-two">
                                <img
                                    src={mugImage}
                                    alt="AI generated mug product"
                                />
                            </div>

                            <div className="hero-photo hero-photo-three">
                                <img
                                    src={pillowImage}
                                    alt="AI generated pillow product"
                                />
                            </div>
                        </div>

                        <div className="floating-chip floating-chip-two">
                            <span className="chip-dot"></span>
                            AI image ready
                        </div>
                    </div>
                </section>

                {/* =========================
                    GALLERY
                ========================= */}

                <section
                    id="gallery"
                    className="section"
                >
                    <div className="section-heading">
                        <div>
                            <p className="section-label">
                                Made with AI Product Studio
                            </p>

                            <h2 className="section-title">
                                From prompt to visual.
                            </h2>
                        </div>

                        <p className="section-description">
                            Explore a collection of product concepts generated
                            from simple creative directions.
                        </p>
                    </div>

                    <div className="gallery-grid">
                        {galleryItems.map((item) => (
                            <div
                                key={item.title}
                                className={`gallery-card ${item.className}`}
                                tabIndex={0}
                                role="button"
                            >
                                <div className="gallery-art">
                                    <img
                                        src={item.image}
                                        alt={item.title}
                                    />
                                </div>

                                <div className="gallery-overlay">
                                    <h3 className="gallery-title">
                                        {item.title}
                                    </h3>

                                    <p className="gallery-prompt">
                                        {item.prompt}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* =========================
                    CTA
                ========================= */}

                <section
                    id="cta"
                    className="cta-section"
                >
                    <div className="cta-card">
                        <div className="cta-content">
                            <h2 className="cta-title">
                                Your next product image
                                <br />
                                starts with a prompt.
                            </h2>

                            <p className="cta-description">
                                Create product visuals, experiment with ideas,
                                and turn concepts into images without needing
                                a full design workflow.
                            </p>

                            <Link
                                to="/register"
                                className="cta-button"
                            >
                                <span>Start creating free</span>
                                <span>→</span>
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            {/* =========================
                FOOTER
            ========================= */}

            <footer className="home-footer">
                <div className="footer-brand">
                    AI Product Studio
                </div>

                <div className="footer-links">
                    <a
                        href="#gallery"
                        className="footer-link"
                    >
                        Explore
                    </a>

                    <Link
                        to="/login"
                        className="footer-link"
                    >
                        Log in
                    </Link>

                    <Link
                        to="/register"
                        className="footer-link"
                    >
                        Create account
                    </Link>
                </div>

                <div className="footer-copy">
                    © {new Date().getFullYear()} AI Product Studio
                </div>
            </footer>
        </div>
    );
}

export default Home;
