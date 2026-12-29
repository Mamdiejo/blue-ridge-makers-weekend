# Blue Ridge Makers' Weekend — Concept Project

A responsive multi-day event schedule and pricing hub designed to replace cluttered static PDFs with an organized, interactive web view.

*Note: This is a mock/concept portfolio project built with fictional event data.*

## Project Goal
Provide attendees with a fast, mobile-friendly way to browse a 3-day craft and workshop weekend, compare ticket tiers, and build a personal itinerary with automatic materials-fee tracking.

## Key Features
- **Structured Data:** All session details (times, rooms, hosts, fees, and descriptions) are loaded dynamically from `schedule.json`.
- **Multi-Day & Category Filtering:** Switch between Friday, Saturday, and Sunday tabs while filtering by Workshops, Live Demos, or Market & Q&A.
- **Live Keyword Search:** Filter sessions instantly by title, room, host, or description.
- **Personal Itinerary (`My Schedule ★`):** Save sessions across all three days using `localStorage`, view them grouped by day, and track total extra materials fees in real time.
- **Responsive Pricing & Native FAQ:** Clean 3-tier pass comparison grid and a zero-JavaScript `<details>` FAQ accordion.

## Built With
- HTML5
- CSS3 (Variables, Flexbox, Responsive Grid)
- Vanilla JavaScript (ES6+, Fetch API, `localStorage`)
- JSON