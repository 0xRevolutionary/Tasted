#!/usr/bin/env python3
"""Seed Tasted with a realistic demo community.

The script talks to the running stack through the public nginx entrypoint
(``https://localhost:8443``), downloads the food photography and portraits it
needs, uploads the images through the upload service, then creates:

* food lovers and restaurant accounts (with avatars and profiles)
* restaurants and menu items (photos included)
* posts (reviews and restaurant posts, photos included)
* comments, likes and follows
* backdated timestamps so the feed looks lived-in instead of freshly seeded

It is safe to run more than once: users are logged in instead of recreated,
restaurants/menu items/posts are matched by name or caption, and likes/follows
are idempotent.

Requirements: ``pip install requests pillow``.
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import random
import re
import subprocess
import sys
import time
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit

import requests
from PIL import Image, ImageOps

if sys.version_info < (3, 9):
    raise SystemExit("Python 3.9 or newer is required.")

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

REPO_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_ASSET_DIR = Path(__file__).resolve().parent / "demo_assets" / "food"
DEFAULT_AVATAR_DIR = Path(__file__).resolve().parent / "demo_assets" / "avatars"
DEFAULT_PASSWORD = "TastedDemo2026!"
USER_AGENT = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0 Safari/537.36"
)

# Delish's images are served from this origin; we fetch the original and crop
# a square locally so the feed and menu cards look consistent.
DELISH_IMAGE_HOST = "https://hips.hearstapps.com/hmg-prod/images/"

# filename -> Delish image filename
FOOD_IMAGES = {
    "black-bean-tostadas.jpg": "black-bean-tostadas-index-6660d3e1cf692.jpg",
    "omelette-quesadilla.jpg": "tomato-basil-feta-omelette-quesadilla-vertical-667f0fadb10e5.jpg",
    "queso-mac.jpg": "queso-mac-and-cheese-vertical-3-667c7e2f2a44e.jpg",
    "cornflake-chicken-tenders.jpg": "cornflake-crusted-chicken-tenders-vertical-65cfd46d8024d.jpg",
    "tater-tot-pot-pie.jpg": "tater-tot-chicken-pot-pie-vertical-3-66704806752d5.jpg",
    "garlic-parmesan-skewers.jpg": "garlic-parmesan-chicken-skewers-lead-6671a2d6a6f22.jpg",
    "burger-bowl.jpg": "del069924-burger-bowls-web-424-jg-vertical-667af8494446f.jpg",
    "turkey-lavash-wrap.jpg": "turkey-lavash-wrap-vertical-65df624e72bb0.jpg",
    "double-smash-burger.jpg": "big-mac-vertical-2-66574ee51604e.jpg",
    "taco-salad.jpg": "taco-salad-vertical-6425d9d904af3.jpg",
    "crunchwrap.jpg": "crunchwrap-supreme-vertical-1545624033.jpg",
    "pinwheel-sandwiches.jpg": "pinwheel-sandwiches4-1671200037.jpg",
    "flamin-hot-nachos.jpg": "flaming-hot-nachos-vertical-6570e53a67667.jpg",
    "smash-salad.jpg": "big-mac-salad-vertical-2-6480e6b5ab8a0.jpg",
    "chicken-caesar-wrap.jpg": "chicken-caesar-wrap3-1661967683.jpg",
    "burrito-bowl.jpg": "copycat-chipotle-burrito-bowl-lead-641dd73457a4b.jpg",
    "creamy-tomato-pasta.jpg": "delish-221213-creamy-vegan-tomato-pasta-014-rl-1-1671485652.jpg",
    "strawberry-poppyseed-salad.jpg": "copycat-panera-bread-strawberry-poppyseed-salad-vertical-641df00f2fdc7.jpg",
    "tuna-sandwich.jpg": "delish-230516-tuna-salad-074-rl-vertical-6478b8fac1199.jpg",
    "beef-chili.jpg": "best-ever-beef-chili-index-1677260488.jpg",
    "chicken-meatball-soup.jpg": "marry-me-chicken-meatball-soup-socialindex-web-0347-mh-del089925-68c86d6108904.jpg",
    "marry-me-chicken.jpg": "1d09a24f-5b76-49f4-9ad6-496acdc03933.jpg",
    "sesame-meatballs.jpg": "2a94ac9a-ed50-4e7f-9cf6-3c5a99c6c736.jpg",
    "shepherds-pie.jpg": "del099923-shepherds-pie-0734-eb-hi-res-index-65247dfb3fd78.jpg",
    "slow-cooker-chicken.jpg": "slow-cooker-garlic-parmesan-chicken-socialindex-web-0927-jg-del109925-69050bd978a5f.jpg",
    "meatball-parm-orzo.jpg": "meatball-parm-orzo-secondary-67328a335011d.jpg",
    "beef-empanadas.jpg": "3518e378-875a-417a-8802-68e0f72aad5e.jpg",
    "pancakes.jpg": "best-homemade-pancakes-index-640775a2dbad8.jpg",
    "zuppa-toscana.jpg": "d8878136-804a-4089-899b-cf702a980c41.jpg",
    "stuffed-peppers.jpg": "stuffed-peppers-index-649c91e2e2259.jpg",
}

# pravatar.cc image ids for the demo portraits.
AVATAR_IDS = (47, 12, 44, 15, 32, 51, 26, 56, 20, 60, 1, 5, 8, 11, 16)

# ---------------------------------------------------------------------------
# Demo people
# ---------------------------------------------------------------------------

USERS = [
    {
        "username": "amira.eats",
        "role": "food_lover",
        "bio": "Food writer chasing the best bite in Casablanca. Pasta, markets and very strong coffee.",
        "cuisine": ["italian", "moroccan", "brunch"],
        "language": ["en", "fr", "ar"],
        "price_range": [2, 3],
    },
    {
        "username": "youssef.bites",
        "role": "food_lover",
        "bio": "Burger loyalist. I will try anything once, twice if there is cheese involved.",
        "cuisine": ["burgers", "mexican", "comfort food"],
        "language": ["en", "fr"],
        "price_range": [1, 2],
    },
    {
        "username": "salma.foodie",
        "role": "food_lover",
        "bio": "Brunch person, salad skeptic, dessert defender. Always ordering one more coffee.",
        "cuisine": ["brunch", "salads", "coffee"],
        "language": ["en", "ar"],
        "price_range": [2, 3],
    },
    {
        "username": "omar.eats",
        "role": "food_lover",
        "bio": "Eating my way through Morocco one lunch at a time. Big plate energy.",
        "cuisine": ["moroccan", "mexican", "italian"],
        "language": ["en", "fr", "ar"],
        "price_range": [1, 2],
    },
    {
        "username": "leila.bakes",
        "role": "food_lover",
        "bio": "Pastry chef by day, professional snacker by night. Will travel for good bread.",
        "cuisine": ["pastry", "brunch", "desserts"],
        "language": ["en", "fr"],
        "price_range": [2, 3],
    },
    {
        "username": "hicham.grills",
        "role": "food_lover",
        "bio": "Weekend griller. Crispy edges, tender chicken, no sad salads.",
        "cuisine": ["grill", "burgers", "comfort food"],
        "language": ["en", "ar"],
        "price_range": [1, 2],
    },
    {
        "username": "nadia.plates",
        "role": "food_lover",
        "bio": "Plates, pictures and honest reviews. Mostly here for the bread.",
        "cuisine": ["italian", "brunch", "mexican"],
        "language": ["en", "fr", "ar"],
        "price_range": [2, 3],
    },
    {
        "username": "thehungrymole",
        "role": "food_lover",
        "bio": "Anonymous eater. Loud opinions about sauce. Quietly judging your order.",
        "cuisine": ["street food", "burgers", "salads"],
        "language": ["en"],
        "price_range": [1, 2],
    },
    {
        "username": "sana.eats",
        "role": "food_lover",
        "bio": "Casual foodie. I follow the smell of garlic and the sound of a good crust.",
        "cuisine": ["italian", "mexican", "comfort food"],
        "language": ["en", "ar"],
        "price_range": [1, 2, 3],
    },
    {
        "username": "adam.bites",
        "role": "food_lover",
        "bio": "Coffee, carbs and long lunches with friends. Mostly carbs.",
        "cuisine": ["brunch", "burgers", "comfort food"],
        "language": ["en", "fr"],
        "price_range": [1, 2],
    },
    {
        "username": "nonnas.table",
        "role": "food_business",
        "bio": "Nonna's Table — hand-rolled pasta, slow sauces and a permanent smell of garlic.",
        "cuisine": ["italian", "pasta"],
        "language": ["en", "fr", "it"],
        "price_range": [2, 3],
    },
    {
        "username": "griddle.club",
        "role": "food_business",
        "bio": "The Griddle Club — all-day brunch, proper coffee and pancakes worth an alarm.",
        "cuisine": ["brunch", "coffee", "pastry"],
        "language": ["en", "fr"],
        "price_range": [2],
    },
    {
        "username": "smash.stack",
        "role": "food_business",
        "bio": "Smash & Stack — smashed patties, crispy chicken and a very serious mac and cheese.",
        "cuisine": ["burgers", "american"],
        "language": ["en"],
        "price_range": [1, 2],
    },
    {
        "username": "casa.sol",
        "role": "food_business",
        "bio": "Casa Sol — bright Mexican plates, slow-cooked fillings and far too many good salsas.",
        "cuisine": ["mexican", "latin"],
        "language": ["en", "es", "fr"],
        "price_range": [1, 2],
    },
    {
        "username": "ladle.loaf",
        "role": "food_business",
        "bio": "Ladle & Loaf — pies, soups and the kind of gravy that fixes a bad day.",
        "cuisine": ["comfort food", "soups", "pies"],
        "language": ["en", "fr"],
        "price_range": [1, 2],
    },
]

# ---------------------------------------------------------------------------
# Restaurants, menus and posts
# ---------------------------------------------------------------------------

RESTAURANTS = [
    {
        "owner": "nonnas.table",
        "name": "Nonna's Table",
        "slug": "nonnas-table",
        "description": "A neighbourhood Italian trattoria with hand-rolled pasta, slow sauces and a permanent smell of garlic.",
        "address": "18 Rue Ibn Batouta",
        "city": "Casablanca",
        "country": "Morocco",
        "latitude": "33.59",
        "longitude": "-7.62",
        "timezone": "Africa/Casablanca",
        "price_range": "$$",
        "phone": "+212522301801",
        "email": "hello@nonnastable.ma",
        "opening_hours": "12:00:00",
        "menu": [
            ("Creamy Tomato Rigatoni", "creamy-tomato-pasta.jpg", "Slow-simmered tomato sauce, cream and rigatoni finished with basil and parmesan.", "95.0000", "mains"),
            ("Meatball Parm Orzo", "meatball-parm-orzo.jpg", "Beef meatballs, tomato orzo and a blanket of melted mozzarella.", "120.0000", "mains"),
            ("Marry-Me Chicken", "marry-me-chicken.jpg", "Pan-seared chicken in a sun-dried tomato cream sauce with greens.", "140.0000", "mains"),
            ("Tuscan Sausage & Kale Soup", "zuppa-toscana.jpg", "Creamy broth with sausage, potatoes and kale. Comes with warm bread.", "75.0000", "starters"),
            ("Garlic-Parmesan Chicken Skewers", "garlic-parmesan-skewers.jpg", "Charred chicken skewers brushed with garlic-parmesan butter.", "110.0000", "starters"),
            ("Romano Stuffed Peppers", "stuffed-peppers.jpg", "Sweet peppers filled with tomato rice, beef and pecorino.", "88.0000", "mains"),
        ],
    },
    {
        "owner": "griddle.club",
        "name": "The Griddle Club",
        "slug": "griddle-club",
        "description": "All-day brunch, proper coffee and pancakes worth setting an alarm for.",
        "address": "45 Boulevard Anfa",
        "city": "Casablanca",
        "country": "Morocco",
        "latitude": "33.60",
        "longitude": "-7.63",
        "timezone": "Africa/Casablanca",
        "price_range": "$$",
        "phone": "+212522301802",
        "email": "hello@griddleclub.ma",
        "opening_hours": "08:00:00",
        "menu": [
            ("Buttermilk Pancake Stack", "pancakes.jpg", "Three thick pancakes, salted butter and maple syrup on the side.", "65.0000", "breakfast"),
            ("Tomato-Basil Feta Omelette Quesadilla", "omelette-quesadilla.jpg", "A folded omelette-quesadilla with tomato, basil and feta.", "80.0000", "breakfast"),
            ("Turkey & Veggie Lavash Wrap", "turkey-lavash-wrap.jpg", "Roast turkey, spinach, cucumber and red pepper in a soft lavash.", "70.0000", "lunch"),
            ("Strawberry Poppyseed Salad", "strawberry-poppyseed-salad.jpg", "Chicken, strawberries, mandarin and blueberries with poppyseed dressing.", "85.0000", "lunch"),
            ("Club Pinwheel Sandwiches", "pinwheel-sandwiches.jpg", "Rolled club sandwiches with turkey, cheese and a little crunch.", "55.0000", "lunch"),
            ("Tuna Salad on Multigrain", "tuna-sandwich.jpg", "House tuna salad, crisp lettuce and pickles on toasted multigrain.", "75.0000", "lunch"),
        ],
    },
    {
        "owner": "smash.stack",
        "name": "Smash & Stack",
        "slug": "smash-stack",
        "description": "Smashed patties, crispy chicken and a very serious mac and cheese.",
        "address": "7 Avenue Mohammed VI",
        "city": "Rabat",
        "country": "Morocco",
        "latitude": "34.03",
        "longitude": "-6.85",
        "timezone": "Africa/Casablanca",
        "price_range": "$$",
        "phone": "+212537301803",
        "email": "hello@smashandstack.ma",
        "opening_hours": "12:00:00",
        "menu": [
            ("Double Smash Burger", "double-smash-burger.jpg", "Two smashed patties, American cheese, pickles and house sauce.", "110.0000", "mains"),
            ("Burger Bowl", "burger-bowl.jpg", "Everything from the burger, minus the bun, over crisp lettuce.", "95.0000", "mains"),
            ("Smash Salad", "smash-salad.jpg", "Iceberg, beef, pickles, tomato and a big spoon of burger sauce.", "85.0000", "salads"),
            ("Queso Mac & Cheese", "queso-mac.jpg", "Creamy mac topped with queso, avocado and pickled jalapenos.", "60.0000", "sides"),
            ("Cornflake Chicken Tenders", "cornflake-chicken-tenders.jpg", "Extra-crispy tenders with honey mustard for dipping.", "70.0000", "starters"),
            ("Chicken Caesar Wrap", "chicken-caesar-wrap.jpg", "Grilled chicken, romaine and parmesan in a toasted wrap.", "80.0000", "lunch"),
        ],
    },
    {
        "owner": "casa.sol",
        "name": "Casa Sol",
        "slug": "casa-sol",
        "description": "Bright Mexican plates, slow-cooked fillings and far too many good salsas.",
        "address": "12 Derb Sidi Bouloukat",
        "city": "Marrakech",
        "country": "Morocco",
        "latitude": "31.63",
        "longitude": "-7.99",
        "timezone": "Africa/Casablanca",
        "price_range": "$$",
        "phone": "+212524301804",
        "email": "hello@casasol.ma",
        "opening_hours": "11:30:00",
        "menu": [
            ("Black Bean Tostadas", "black-bean-tostadas.jpg", "Crisp tostadas with black beans, avocado, cheese and pico de gallo.", "70.0000", "starters"),
            ("Taco Salad", "taco-salad.jpg", "Romaine, seasoned beef, beans, tomato and sour cream.", "85.0000", "salads"),
            ("Crunchwrap Supreme", "crunchwrap.jpg", "Grilled tortilla packed with beef, cheese, lettuce and crunch.", "95.0000", "mains"),
            ("Adobo Chicken Burrito Bowl", "burrito-bowl.jpg", "Chicken, rice, beans, corn salsa, guacamole and cilantro.", "105.0000", "mains"),
            ("Smoky Beef Chili", "beef-chili.jpg", "Slow-cooked chili with sour cream, cheddar and spring onion.", "90.0000", "mains"),
            ("Golden Beef Empanadas", "beef-empanadas.jpg", "Crisp pastry triangles filled with spiced beef and potato.", "65.0000", "starters"),
            ("Flamin' Hot Nachos", "flamin-hot-nachos.jpg", "Loaded nachos with hot cheese, jalapenos, beans and cilantro.", "75.0000", "starters"),
        ],
    },
    {
        "owner": "ladle.loaf",
        "name": "Ladle & Loaf",
        "slug": "ladle-loaf",
        "description": "Comfort food for slow days: pies, soups and the kind of gravy that fixes things.",
        "address": "3 Rue de la Liberté",
        "city": "Tangier",
        "country": "Morocco",
        "latitude": "35.77",
        "longitude": "-5.80",
        "timezone": "Africa/Casablanca",
        "price_range": "$",
        "phone": "+212539301805",
        "email": "hello@ladleandloaf.ma",
        "opening_hours": "11:00:00",
        "menu": [
            ("Tater Tot Chicken Pot Pie", "tater-tot-pot-pie.jpg", "Creamy chicken and vegetables under a golden tater tot crust.", "95.0000", "mains"),
            ("Sunday Shepherd's Pie", "shepherds-pie.jpg", "Slow-cooked beef and vegetables topped with buttery mash.", "110.0000", "mains"),
            ("Chicken Meatball Soup", "chicken-meatball-soup.jpg", "A bright tomato broth with chicken meatballs and greens.", "75.0000", "soups"),
            ("Slow-Cooker Garlic-Parmesan Chicken", "slow-cooker-chicken.jpg", "Tender chicken, baby potatoes, lemon and parmesan.", "130.0000", "mains"),
            ("Sesame-Soy Meatballs", "sesame-meatballs.jpg", "Sticky meatballs with sesame, spring onion and steamed rice.", "85.0000", "mains"),
        ],
    },
]

# Explicit post plans keep captions matched to the actual dish and restaurant.
POST_PLANS = [
    # Amira — food writer, pasta and brunch
    ("amira.eats", "nonnas-table", "Creamy Tomato Rigatoni", 5,
     "A very serious {dish} situation at {resto}. The sauce alone is worth the trip."),
    ("amira.eats", "griddle-club", "Buttermilk Pancake Stack", 4,
     "Slow morning, late breakfast, {dish} at {resto}. This is the assignment."),
    ("amira.eats", "casa-sol", "Black Bean Tostadas", 5,
     "The textures on this {dish} at {resto}! Crispy, soft, saucy, all at once."),
    ("amira.eats", "ladle-loaf", "Tater Tot Chicken Pot Pie", 5,
     "Rainy day cure: {dish} at {resto} and a window seat."),

    # Youssef — burgers and big plates
    ("youssef.bites", "smash-stack", "Double Smash Burger", 5,
     "I've eaten a lot of {dish} this year. This one at {resto} is top three."),
    ("youssef.bites", "casa-sol", "Crunchwrap Supreme", 4,
     "Ordered the {dish} at {resto} 'to share'. Reader, I did not share."),
    ("youssef.bites", "nonnas-table", "Meatball Parm Orzo", 5,
     "If you're anywhere near {city}, order the {dish} at {resto}. That's the whole post."),
    ("youssef.bites", "smash-stack", "Queso Mac & Cheese", 5,
     "The {dish} at {resto} has no business being this good on a Tuesday."),

    # Salma — brunch person
    ("salma.foodie", "griddle-club", "Tomato-Basil Feta Omelette Quesadilla", 4,
     "Came for the {dish}, stayed for the people-watching. {resto} never misses."),
    ("salma.foodie", "casa-sol", "Adobo Chicken Burrito Bowl", 5,
     "The {dish} at {resto}: simple, fresh and exactly what I wanted today."),
    ("salma.foodie", "nonnas-table", "Tuscan Sausage & Kale Soup", 5,
     "The {dish} at {resto} is a whole mood. Comfort food with a little attitude."),
    ("salma.foodie", "griddle-club", "Strawberry Poppyseed Salad", 4,
     "Not usually a {dish} person, but {resto} changed my mind."),

    # Omar — lunch crawler
    ("omar.eats", "casa-sol", "Taco Salad", 4,
     "Lunch break done right: {dish} at {resto}, extra napkins, no regrets."),
    ("omar.eats", "smash-stack", "Burger Bowl", 5,
     "You know a {dish} is good when you stop talking halfway through. {resto} wins."),
    ("omar.eats", "ladle-loaf", "Sunday Shepherd's Pie", 5,
     "The {dish} at {resto} tastes like someone's grandmother is running the kitchen. Compliment."),
    ("omar.eats", "nonnas-table", "Marry-Me Chicken", 5,
     "The first thing I'm ordering again at {resto}: the {dish}."),

    # Leila — pastry and brunch
    ("leila.bakes", "griddle-club", "Buttermilk Pancake Stack", 5,
     "Took my sister to {resto} for the {dish}. She ordered a second one. I'm not judging."),
    ("leila.bakes", "griddle-club", "Club Pinwheel Sandwiches", 4,
     "Some places just get the {dish} right. {resto} is one of them."),
    ("leila.bakes", "casa-sol", "Golden Beef Empanadas", 5,
     "That first bite of {dish} at {resto}… yeah, we're coming back next week."),
    ("leila.bakes", "ladle-loaf", "Chicken Meatball Soup", 5,
     "Weekend highlight: the {dish} at {resto}, followed by a very slow walk home."),

    # Hicham — crispy things
    ("hicham.grills", "smash-stack", "Cornflake Chicken Tenders", 5,
     "The {dish} at {resto} is proof that the simplest things are usually the best."),
    ("hicham.grills", "casa-sol", "Flamin' Hot Nachos", 4,
     "Posting this {dish} from {resto} before I eat it all and forget my manners."),
    ("hicham.grills", "ladle-loaf", "Slow-Cooker Garlic-Parmesan Chicken", 5,
     "Dragged three friends to {resto} for the {dish}. All three are now regulars."),

    # Nadia — honest plates
    ("nadia.plates", "nonnas-table", "Romano Stuffed Peppers", 4,
     "Living proof that good {dish} doesn't need a fancy table. {resto} gets it."),
    ("nadia.plates", "griddle-club", "Tuna Salad on Multigrain", 4,
     "A quiet lunch at {resto}, the {dish}, and a very good book. Ten out of ten."),
    ("nadia.plates", "casa-sol", "Smoky Beef Chili", 5,
     "My go-to order at {resto} is the {dish}, and I see no reason to change."),

    # The Hungry Mole — sauce opinions
    ("thehungrymole", "smash-stack", "Smash Salad", 4,
     "I don't make the rules: if the {dish} at {resto} is on the menu, I'm ordering it."),
    ("thehungrymole", "casa-sol", "Crunchwrap Supreme", 5,
     "The line at {resto} was worth it for the {dish}. Ask me again tomorrow and I'll say the same."),
    ("thehungrymole", "griddle-club", "Turkey & Veggie Lavash Wrap", 4,
     "Took a friend who 'doesn't really like {dish}' to {resto}. They finished mine."),

    # Sana — garlic radar
    ("sana.eats", "nonnas-table", "Garlic-Parmesan Chicken Skewers", 5,
     "The portion on this {dish} at {resto} is dangerously generous."),
    ("sana.eats", "casa-sol", "Black Bean Tostadas", 5,
     "No filter needed when the {dish} at {resto} shows up looking like this."),
    ("sana.eats", "ladle-loaf", "Sesame-Soy Meatballs", 4,
     "Late lunch at {resto}. The {dish} was worth moving my whole afternoon for."),

    # Adam — carbs and coffee
    ("adam.bites", "griddle-club", "Club Pinwheel Sandwiches", 4,
     "Small place, big flavours. The {dish} at {resto} is the move."),
    ("adam.bites", "smash-stack", "Chicken Caesar Wrap", 4,
     "If you only order one thing at {resto}, make it the {dish}. You're welcome."),
    ("adam.bites", "ladle-loaf", "Tater Tot Chicken Pot Pie", 5,
     "Every time I think I've found my favourite at {resto}, the {dish} says otherwise."),

    # Restaurant accounts
    ("nonnas.table", "nonnas-table", "Creamy Tomato Rigatoni", None,
     "Fresh out of the kitchen: our {dish}. Come hungry."),
    ("nonnas.table", "nonnas-table", "Marry-Me Chicken", None,
     "Behind the pass: a closer look at our {dish}."),
    ("nonnas.table", "nonnas-table", "Meatball Parm Orzo", None,
     "New on the menu: {dish}. First batch is already going fast."),
    ("nonnas.table", "nonnas-table", "Tuscan Sausage & Kale Soup", None,
     "A little Sunday inspiration from our kitchen: {dish}."),

    ("griddle.club", "griddle-club", "Buttermilk Pancake Stack", None,
     "Today's special — {dish}, made from scratch this morning."),
    ("griddle.club", "griddle-club", "Tomato-Basil Feta Omelette Quesadilla", None,
     "Chef's pick of the day: the {dish}. Pairs well with a seat by the window."),
    ("griddle.club", "griddle-club", "Club Pinwheel Sandwiches", None,
     "Our {dish}, in its natural habitat. Lunch service starts at noon."),
    ("griddle.club", "griddle-club", "Strawberry Poppyseed Salad", None,
     "A plate of {dish} and a table by the window. That's the whole plan."),

    ("smash.stack", "smash-stack", "Double Smash Burger", None,
     "The {dish} your group chat is going to be talking about."),
    ("smash.stack", "smash-stack", "Cornflake Chicken Tenders", None,
     "A closer look at the {dish} before it leaves the pass."),
    ("smash.stack", "smash-stack", "Queso Mac & Cheese", None,
     "Some things are worth the queue. The {dish} is one of them."),
    ("smash.stack", "smash-stack", "Burger Bowl", None,
     "This is what {dish} looks like when the whole kitchen is happy."),

    ("casa.sol", "casa-sol", "Black Bean Tostadas", None,
     "The {dish} is back on the menu this week. You asked, we listened."),
    ("casa.sol", "casa-sol", "Adobo Chicken Burrito Bowl", None,
     "The {dish} is moving fast today. You've been warned."),
    ("casa.sol", "casa-sol", "Flamin' Hot Nachos", None,
     "Sunday kitchen notes: more {dish}, less small talk."),
    ("casa.sol", "casa-sol", "Golden Beef Empanadas", None,
     "The {dish} is on all week at {resto}. Bring a friend who eats properly."),

    ("ladle.loaf", "ladle-loaf", "Tater Tot Chicken Pot Pie", None,
     "Making the {dish} the way we always have — slowly, and with too much garlic."),
    ("ladle.loaf", "ladle-loaf", "Sunday Shepherd's Pie", None,
     "Meet the {dish}: one of the plates we're proudest of at {resto}."),
    ("ladle.loaf", "ladle-loaf", "Chicken Meatball Soup", None,
     "Our {dish} is made in small batches, so when it's gone, it's gone."),
    ("ladle.loaf", "ladle-loaf", "Slow-Cooker Garlic-Parmesan Chicken", None,
     "We put the {dish} on the menu for you. Please come prove us right."),
]

COMMENT_TEXTS = [
    "That crust 😍",
    "Okay this looks unreal.",
    "Portion size looks generous!",
    "Need to try this ASAP.",
    "The sauce on that though.",
    "Adding it to my list right now.",
    "How spicy is it?",
    "This is my sign to book a table.",
    "I can almost smell it through the screen.",
    "Their {dish} is elite.",
    "Saving this for the weekend.",
    "Looks even better than the menu photo.",
    "I was there last week — can confirm.",
    "Please tell me they do takeaway.",
    "That plate is calling my name.",
    "The lighting, the food, the vibes. 10/10.",
    "You always find the good spots.",
    "My wallet is not ready for this.",
    "This deserves a second visit.",
    "Came here because of your post. No regrets.",
    "The crisp on those edges!",
    "Recipe??",
    "Tagging my lunch buddy in spirit.",
    "That's a proper portion.",
    "I need this in my life today.",
    "Best thing I've seen on here all week.",
    "The colours on that plate!",
    "You had me at garlic.",
    "Every time you post I get hungry.",
    "Adding this to the must-eat list.",
    "We went yesterday and it was packed for a reason.",
    "This looks like a hug on a plate.",
    "Okay, fine, I'll order dessert too.",
    "The broth looks so rich.",
    "What's the price on this one?",
    "That sesame situation is doing things to me.",
    "Take my money.",
    "The perfect weekend lunch.",
    "I'm not sharing this one.",
    "Booked a table for Friday.",
    "This is the content I'm here for.",
    "I'd fight someone for that last bite.",
    "Simple food done properly. Love to see it.",
    "That plate is basically a personality.",
    "Adding a walk to my plans just to justify this.",
    "The way this made my stomach growl.",
]

BUSINESS_REPLIES = [
    "Thank you! We're so glad you enjoyed it 🧡",
    "Appreciate it! Come back soon — the {dish} is on all week.",
    "That means a lot. See you at the counter!",
    "Thanks for the love! Tell them we said hi.",
    "We're blushing. New specials drop every Monday.",
    "Glad the {dish} hit the spot. The kitchen says thank you.",
    "This made our whole team smile. Come hungry next time.",
    "Thanks for stopping by! Save room for dessert next visit.",
]

FOLLOW_GRAPH_SEED = "tasted-demo-follow-graph-v1"

# ---------------------------------------------------------------------------
# HTTP helpers
# ---------------------------------------------------------------------------


class TastedAPI:
    def __init__(self, base_url: str):
        self.base_url = base_url.rstrip("/")
        self.session = requests.Session()
        self.session.verify = False
        self.session.headers.update({
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
        })
        requests.packages.urllib3.disable_warnings()  # type: ignore[attr-defined]

    def url(self, path: str) -> str:
        return f"{self.base_url}{path}"

    def request(self, method: str, path: str, token: str | None = None, **kwargs):
        headers = dict(kwargs.pop("headers", {}))
        if token:
            headers["Authorization"] = f"Bearer {token}"
        for attempt in range(5):
            response = self.session.request(
                method, self.url(path), headers=headers, timeout=120, **kwargs
            )
            if response.status_code != 429:
                return response
            # nginx rate-limits the public API; back off and retry.
            for upload in kwargs.get("files", {}).values():
                handle = upload[1]
                if hasattr(handle, "seek"):
                    handle.seek(0)
            time.sleep(1.0 + attempt * 0.75)
        return response

    def json_or_raise(self, response, label: str):
        if response.status_code >= 400:
            raise RuntimeError(
                f"{label} failed ({response.status_code}): {response.text[:400]}"
            )
        try:
            return response.json()
        except ValueError as exc:
            raise RuntimeError(f"{label} returned non-JSON: {response.text[:300]}") from exc


def decode_access_token(token: str) -> dict:
    payload = token.split(".")[1]
    payload += "=" * (-len(payload) % 4)
    return json.loads(base64.urlsafe_b64decode(payload))


# ---------------------------------------------------------------------------
# Assets
# ---------------------------------------------------------------------------


def download_food_assets(asset_dir: Path, force: bool = False) -> None:
    asset_dir.mkdir(parents=True, exist_ok=True)
    for filename, remote_name in FOOD_IMAGES.items():
        destination = asset_dir / filename
        if destination.exists() and destination.stat().st_size > 0 and not force:
            continue
        source = DELISH_IMAGE_HOST + remote_name
        print(f"  downloading {filename}")
        response = requests.get(
            source,
            headers={"User-Agent": USER_AGENT, "Referer": "https://www.delish.com/"},
            timeout=120,
        )
        response.raise_for_status()
        image = Image.open(BytesIO(response.content)).convert("RGB")
        image = ImageOps.fit(image, (1080, 1080), method=Image.LANCZOS)
        image.save(destination, "JPEG", quality=86, optimize=True)
        time.sleep(0.2)


def download_avatar_assets(avatar_dir: Path, force: bool = False) -> list[Path]:
    avatar_dir.mkdir(parents=True, exist_ok=True)
    paths = []
    for index, image_id in enumerate(AVATAR_IDS):
        destination = avatar_dir / f"avatar-{index:02d}-{image_id}.jpg"
        if not destination.exists() or destination.stat().st_size == 0 or force:
            print(f"  downloading avatar {image_id}")
            response = requests.get(
                f"https://i.pravatar.cc/600?img={image_id}",
                headers={"User-Agent": USER_AGENT},
                timeout=60,
            )
            response.raise_for_status()
            image = Image.open(BytesIO(response.content)).convert("RGB")
            image = ImageOps.fit(image, (600, 600), method=Image.LANCZOS)
            image.save(destination, "JPEG", quality=90, optimize=True)
            time.sleep(0.2)
        paths.append(destination)
    return paths


# ---------------------------------------------------------------------------
# Seeding
# ---------------------------------------------------------------------------


class Seeder:
    def __init__(self, api: TastedAPI, password: str, asset_dir: Path, avatar_dir: Path):
        self.api = api
        self.password = password
        self.asset_dir = asset_dir
        self.avatar_dir = avatar_dir
        self.users: dict[str, dict] = {}
        self.tokens: dict[str, str] = {}
        self.user_ids: dict[str, str] = {}
        self.restaurants: dict[str, dict] = {}
        self.menu_items: dict[str, dict[str, dict]] = {}
        self.posts: list[dict] = []
        self.created_posts = 0
        self.reused_posts = 0
        self.created_comments = 0
        self.created_likes = 0
        self.created_follows = 0

    # -- users -------------------------------------------------------------

    def ensure_user(self, definition: dict, avatar: Path) -> None:
        username = definition["username"]
        email = f"{username}@tasted.demo"
        register = self.api.request(
            "POST",
            "/api/user/register",
            json={
                "username": username,
                "email": email,
                "password": self.password,
                "role": definition["role"],
            },
        )
        if register.status_code == 200:
            tokens = register.json()
            print(f"  + user {username} ({definition['role']})")
        else:
            login = self.api.request(
                "POST",
                "/api/user/login",
                json={"email": email, "password": self.password},
            )
            if login.status_code != 200:
                raise RuntimeError(
                    f"Could not register or log in {username}: "
                    f"{register.text[:200]} / {login.text[:200]}"
                )
            tokens = login.json()
            print(f"  = user {username} (existing)")

        token = tokens["access"]
        claims = decode_access_token(token)
        user_id = str(claims["user_id"])
        self.tokens[username] = token
        self.user_ids[username] = user_id

        profile = self.api.request(
            "PUT",
            "/api/user/updateUserInfo",
            token=token,
            json={
                "bio": definition["bio"],
                "languages": ",".join(definition["language"]),
                "cuisine": ",".join(definition["cuisine"]),
                "price_range": ",".join(str(value) for value in definition["price_range"]),
            },
        )
        if profile.status_code != 200:
            raise RuntimeError(f"Could not update profile for {username}: {profile.text[:300]}")

        current = self.api.request(
            "GET", f"/api/user/getUserById?user_id={user_id}", token=token
        )
        current.raise_for_status()
        self.users[username] = current.json()

        avatar_url = self.users[username].get("avatar_url") or ""
        if not avatar_url:
            self.upload_avatar(username, avatar)

    def upload_avatar(self, username: str, avatar: Path) -> None:
        token = self.tokens[username]
        user_id = self.user_ids[username]
        with avatar.open("rb") as handle:
            response = self.api.request(
                "POST",
                "/upload/avatar",
                token=token,
                data={"user_id": user_id},
                files={"avatar_pic": (avatar.name, handle, "image/jpeg")},
            )
        if response.status_code != 200:
            raise RuntimeError(f"Avatar upload failed for {username}: {response.text[:300]}")
        time.sleep(0.05)

    # -- restaurants and menus ---------------------------------------------

    def ensure_restaurant(self, definition: dict) -> None:
        owner = definition["owner"]
        token = self.tokens[owner]
        existing = self.api.request("GET", "/api/restaurant/user/", token=token)
        existing.raise_for_status()
        restaurants = existing.json()
        if restaurants:
            restaurant = restaurants[0]
            print(f"  = restaurant {restaurant['name']} (existing)")
        else:
            payload = {
                "name": definition["name"],
                "slug": definition["slug"],
                "description": definition["description"],
                "address": definition["address"],
                "city": definition["city"],
                "country": definition["country"],
                "latitude": definition["latitude"],
                "longitude": definition["longitude"],
                "timezone": definition["timezone"],
                "price_range": definition["price_range"],
                "phone": definition["phone"],
                "email": definition["email"],
                "opening_hours": definition["opening_hours"],
            }
            response = self.api.request("POST", "/api/restaurant/create", token=token, json=payload)
            self.api.json_or_raise(response, f"create restaurant {definition['name']}")
            detail = self.api.request(
                "GET", f"/api/restaurant/id/?id={response.json()['resto_id']}", token=token
            )
            restaurant = self.api.json_or_raise(detail, "fetch restaurant")
            print(f"  + restaurant {restaurant['name']}")
        self.restaurants[definition["slug"]] = restaurant

    def ensure_menu(self, definition: dict) -> None:
        restaurant = self.restaurants[definition["slug"]]
        token = self.tokens[definition["owner"]]
        response = self.api.request(
            "GET", f"/api/restaurant/menu/items/?resto_id={restaurant['id']}", token=token
        )
        items = self.api.json_or_raise(response, "fetch menu")
        by_name = {item["name"]: item for item in items}
        self.menu_items[definition["slug"]] = by_name

        for name, asset, description, price, category in definition["menu"]:
            if name in by_name:
                continue
            photo_url = self.upload_food_image(definition["owner"], self.asset_dir / asset)
            create = self.api.request(
                "POST",
                "/api/restaurant/add-menu",
                token=token,
                json={
                    "name": name,
                    "description": description,
                    "price": price,
                    "category": category,
                    "photo_url": photo_url,
                },
            )
            self.api.json_or_raise(create, f"create menu item {name}")
            item = {
                "id": str(create.json()["created-menuItem-id"]),
                "restaurant_id": restaurant["id"],
                "name": name,
                "description": description,
                "price": price,
                "category": category,
                "photo_url": photo_url,
            }
            by_name[name] = item
            print(f"    + menu item {name}")

        # Keep ordering stable for post plans.
        self.menu_items[definition["slug"]] = {
            name: by_name[name] for name, *_ in definition["menu"]
        }

    def upload_food_image(self, username: str, asset: Path) -> str:
        token = self.tokens[username]
        with asset.open("rb") as handle:
            response = self.api.request(
                "POST",
                "/upload/post-image",
                token=token,
                files={"image": (asset.name, handle, "image/jpeg")},
            )
        if response.status_code != 201:
            raise RuntimeError(f"Image upload failed for {username}: {response.text[:300]}")
        time.sleep(0.05)
        # The upload service reports its internal Docker hostname
        # (http://upload:8888/...), which Django's URLField rejects for posts.
        # Store a browser-reachable URL instead; the frontend turns it back
        # into a same-origin /media/ path.
        image_url = response.json()["image_url"]
        return self.api.base_url + urlsplit(image_url).path

    # -- posts -------------------------------------------------------------

    def fetch_posts_for_user(self, username: str) -> dict[str, dict]:
        token = self.tokens[username]
        user_id = self.user_ids[username]
        found = {}
        page = 1
        while page <= 20:
            response = self.api.request(
                "GET", f"/api/social/posts/?user_id={user_id}&page={page}", token=token
            )
            data = self.api.json_or_raise(response, f"list posts for {username}")
            results = data.get("results", [])
            for post in results:
                found[post["caption"]] = post
            if not data.get("next") or not results:
                break
            page += 1
        return found

    def ensure_posts(self) -> None:
        posters = {plan[0] for plan in POST_PLANS}
        existing = {username: self.fetch_posts_for_user(username) for username in posters}

        for author, slug, item_name, rating, caption_template in POST_PLANS:
            restaurant = self.restaurants[slug]
            menu_item = self.menu_items[slug][item_name]
            caption = caption_template.format(
                dish=item_name,
                resto=restaurant["name"],
                city=restaurant["city"],
            )
            if caption in existing.get(author, {}):
                post = existing[author][caption]
                self.reused_posts += 1
                self.posts.append({
                    "id": post["id"],
                    "user_id": post["user_id"],
                    "author": author,
                    "caption": post["caption"],
                    "restaurant_slug": slug,
                    "item_name": item_name,
                })
                continue

            asset = next(
                Path(asset) for name, asset, *_ in next(
                    definition["menu"]
                    for definition in RESTAURANTS
                    if definition["slug"] == slug
                )
                if name == item_name
            )
            photo_url = self.upload_food_image(author, self.asset_dir / asset)
            payload = {
                "restaurant_id": restaurant["id"],
                "menu_item_id": menu_item["id"],
                "caption": caption,
                "photo_url": photo_url,
            }
            if rating is not None:
                payload["rating"] = rating
            response = self.api.request(
                "POST", "/api/social/posts/", token=self.tokens[author], json=payload
            )
            post = self.api.json_or_raise(response, f"create post for {author}")
            self.created_posts += 1
            existing.setdefault(author, {})[caption] = post
            self.posts.append({
                "id": post["id"],
                "user_id": post["user_id"],
                "author": author,
                "caption": post["caption"],
                "restaurant_slug": slug,
                "item_name": item_name,
            })
            print(f"    + post by {author}: {item_name}")

    # -- comments, likes, follows -----------------------------------------

    def fetch_comments(self, post_id: str) -> set[tuple[str, str]]:
        token = next(iter(self.tokens.values()))
        existing = set()
        page = 1
        while page <= 20:
            response = self.api.request(
                "GET", f"/api/social/comments/?post={post_id}&page={page}", token=token
            )
            data = self.api.json_or_raise(response, "list comments")
            results = data.get("results", [])
            for comment in results:
                existing.add((str(comment["user_id"]), comment["text"]))
            if not data.get("next") or not results:
                break
            page += 1
        return existing

    def seed_comments(self) -> None:
        slugs = {definition["slug"]: definition for definition in RESTAURANTS}
        owners = {
            definition["slug"]: definition["owner"] for definition in RESTAURANTS
        }
        all_usernames = [user["username"] for user in USERS]

        for index, post in enumerate(self.posts):
            slug = post["restaurant_slug"]
            owner = owners[slug]
            rng = random.Random(f"comments:{post['id']}:{index}")
            commenters = [name for name in all_usernames if name != owner]
            rng.shuffle(commenters)
            count = rng.randint(2, 5)
            chosen = commenters[:count]

            # Roughly half of restaurant posts get a reply from the restaurant.
            add_owner_reply = owner != post["author"] and rng.random() < 0.55
            if add_owner_reply:
                chosen.append(owner)

            existing = self.fetch_comments(post["id"])
            texts = COMMENT_TEXTS[:]
            rng.shuffle(texts)
            text_pool = iter(texts)

            for commenter in chosen:
                if commenter == post["author"]:
                    continue
                if commenter == owner:
                    reply = rng.choice(BUSINESS_REPLIES).format(dish=post["item_name"])
                    text = reply
                else:
                    try:
                        text = next(text_pool).format(dish=post["item_name"])
                    except StopIteration:
                        text = "Need to try this ASAP."
                key = (self.user_ids[commenter], text)
                if key in existing:
                    continue
                response = self.api.request(
                    "POST",
                    "/api/social/comments/",
                    token=self.tokens[commenter],
                    json={"post": post["id"], "text": text},
                )
                if response.status_code == 201:
                    self.created_comments += 1
                    existing.add(key)
                elif response.status_code != 400:
                    print(f"    ! comment failed ({response.status_code}): {response.text[:200]}")

    def seed_likes(self) -> None:
        all_usernames = [user["username"] for user in USERS]
        for index, post in enumerate(self.posts):
            rng = random.Random(f"likes:{post['id']}:{index}")
            candidates = [name for name in all_usernames if self.user_ids[name] != post["user_id"]]
            rng.shuffle(candidates)
            count = rng.randint(5, min(12, len(candidates)))
            for liker in candidates[:count]:
                response = self.api.request(
                    "POST",
                    f"/api/social/posts/{post['id']}/like/",
                    token=self.tokens[liker],
                )
                if response.status_code == 200:
                    if response.json().get("is_liked"):
                        self.created_likes += 1
                elif response.status_code != 400:
                    print(f"    ! like failed ({response.status_code}): {response.text[:200]}")

    def seed_follows(self) -> None:
        all_usernames = [user["username"] for user in USERS]
        lovers = [user["username"] for user in USERS if user["role"] == "food_lover"]
        businesses = [user["username"] for user in USERS if user["role"] == "food_business"]
        rng = random.Random(FOLLOW_GRAPH_SEED)
        edges: set[tuple[str, str]] = set()

        # Everyone follows the restaurants.
        for business in businesses:
            for username in all_usernames:
                if username != business:
                    edges.add((username, business))

        # Food lovers follow a slice of each other.
        for lover in lovers:
            peers = [name for name in lovers if name != lover]
            rng.shuffle(peers)
            for peer in peers[: rng.randint(4, 7)]:
                edges.add((lover, peer))

        # Restaurants follow a few regulars back.
        for business in businesses:
            regulars = lovers[:]
            rng.shuffle(regulars)
            for regular in regulars[: rng.randint(3, 5)]:
                edges.add((business, regular))

        for follower, followed in sorted(edges):
            response = self.api.request(
                "POST",
                "/api/user/follow",
                token=self.tokens[follower],
                json={"followed_id": self.user_ids[followed]},
            )
            if response.status_code == 200:
                self.created_follows += 1
            elif response.status_code != 400:
                print(f"    ! follow failed ({response.status_code}): {response.text[:200]}")


# ---------------------------------------------------------------------------
# Backdating
# ---------------------------------------------------------------------------


def read_dotenv(path: Path) -> dict[str, str]:
    values = {}
    if not path.exists():
        return values
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        values[key.strip()] = value.strip().strip('"').strip("'")
    return values


def try_backdate(
    repo_root: Path,
    db_host: str | None = None,
    db_password: str | None = None,
    db_user: str | None = None,
) -> None:
    """Spread demo timestamps across the last few weeks via psql.

    By default the psql client runs inside the compose ``db`` container. When
    ``db_host`` is given (for example when the app runs on another Docker
    daemon), the same container is used as a client to reach that host.
    """
    env = {**os.environ, **read_dotenv(repo_root / ".env")}
    db_user = db_user or env.get("POSTGRES_USER", "admin")
    db_password = db_password or env.get("POSTGRES_PASSWORD", "")
    compose_file = repo_root / "docker-compose.yml"

    def psql(database: str, sql: str) -> None:
        command = [
            "docker-compose",
            "-f",
            str(compose_file),
            "--project-directory",
            str(repo_root),
            "exec",
            "-T",
        ]
        if db_password:
            command += ["-e", f"PGPASSWORD={db_password}"]
        command += ["db", "psql", "-U", db_user]
        if db_host:
            command += ["-h", db_host]
        command += [
            "-d",
            database,
            "-v",
            "ON_ERROR_STOP=1",
            "-c",
            sql,
        ]
        subprocess.run(command, check=True, capture_output=True, text=True)

    social_sql = """
WITH ranked AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY md5(id::text)) AS rn
    FROM posts_post
)
UPDATE posts_post p
SET created_at = NOW() - ((ranked.rn - 1) * INTERVAL '7 hours') - (random() * INTERVAL '2 hours'),
    updated_at = NOW() - ((ranked.rn - 1) * INTERVAL '7 hours') - (random() * INTERVAL '2 hours')
FROM ranked
WHERE p.id = ranked.id;
"""
    comments_sql = """
UPDATE posts_comment c
SET created_at = p.created_at + (NOW() - p.created_at) * (0.15 + random() * 0.7),
    updated_at = p.created_at + (NOW() - p.created_at) * (0.15 + random() * 0.7)
FROM posts_post p
WHERE c.post_id = p.id;
"""
    likes_sql = """
UPDATE posts_like l
SET created_at = p.created_at + (NOW() - p.created_at) * random()
FROM posts_post p
WHERE l.post_id = p.id;
"""
    users_sql = """
UPDATE app_user
SET last_seen = CASE
    WHEN random() < 0.4 THEN NOW() - (random() * INTERVAL '8 minutes')
    ELSE NOW() - INTERVAL '2 days' - (random() * INTERVAL '6 days')
END;
"""

    try:
        psql("social_db", social_sql)
        psql("social_db", comments_sql)
        psql("social_db", likes_sql)
        psql("users_db", users_sql)
    except FileNotFoundError:
        print("  ! docker-compose not found; timestamps left as-is.")
    except subprocess.CalledProcessError as error:
        print(f"  ! could not backdate timestamps: {error.stderr[-400:] if error.stderr else error}")
    else:
        print("  + spread post, comment, like and presence timestamps across the last few weeks")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--base-url",
        default=os.environ.get("TASTED_BASE_URL", "https://localhost:8443"),
        help="Public Tasted URL (default: https://localhost:8443).",
    )
    parser.add_argument(
        "--password",
        default=os.environ.get("TASTED_DEMO_PASSWORD", DEFAULT_PASSWORD),
        help="Password assigned to every demo account.",
    )
    parser.add_argument("--asset-dir", type=Path, default=DEFAULT_ASSET_DIR)
    parser.add_argument("--avatar-dir", type=Path, default=DEFAULT_AVATAR_DIR)
    parser.add_argument("--skip-download", action="store_true", help="Reuse local images only.")
    parser.add_argument("--no-backdate", action="store_true", help="Keep API-generated timestamps.")
    parser.add_argument(
        "--db-host",
        default=None,
        help="Postgres host when the stack runs on another Docker daemon (backdating only).",
    )
    parser.add_argument("--db-user", default=None, help="Postgres user (defaults to .env).")
    parser.add_argument("--db-password", default=None, help="Postgres password (defaults to .env).")
    args = parser.parse_args()

    print("Tasted demo seeder")
    print(f"  target: {args.base_url}")
    print(f"  photos: {args.asset_dir}")
    print(f"  faces:  {args.avatar_dir}")

    if not args.skip_download:
        print("Downloading food photography from delish.com…")
        download_food_assets(args.asset_dir)
        print("Downloading portraits…")
        avatars = download_avatar_assets(args.avatar_dir)
    else:
        avatars = sorted(args.avatar_dir.glob("*.jpg"))
        if len(avatars) < len(USERS):
            raise SystemExit("Not enough local avatars; run without --skip-download.")

    api = TastedAPI(args.base_url)
    seeder = Seeder(api, args.password, args.asset_dir, args.avatar_dir)

    print("Users")
    for index, definition in enumerate(USERS):
        seeder.ensure_user(definition, avatars[index % len(avatars)])

    print("Restaurants & menus")
    for definition in RESTAURANTS:
        seeder.ensure_restaurant(definition)
        seeder.ensure_menu(definition)

    print("Posts")
    seeder.ensure_posts()

    print("Comments")
    seeder.seed_comments()

    print("Likes")
    seeder.seed_likes()

    print("Follows")
    seeder.seed_follows()

    if not args.no_backdate:
        print("Timestamps")
        try_backdate(
            REPO_ROOT,
            db_host=args.db_host,
            db_password=args.db_password,
            db_user=args.db_user,
        )

    print()
    print("Done.")
    print(f"  users:    {len(USERS)}")
    print(f"  posts:    {len(seeder.posts)} ({seeder.created_posts} new, {seeder.reused_posts} existing)")
    print(f"  comments: {seeder.created_comments} new")
    print(f"  likes:    {seeder.created_likes} new")
    print(f"  follows:  {seeder.created_follows} new")
    print()
    print("Demo logins (all use the same password):")
    for definition in USERS:
        print(f"  {definition['username']:<18} {definition['username']}@tasted.demo    {args.password}")
    print()
    print(f"Open {args.base_url} and log in as any of the accounts above.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except KeyboardInterrupt:
        print("\nInterrupted.")
        raise SystemExit(130)
