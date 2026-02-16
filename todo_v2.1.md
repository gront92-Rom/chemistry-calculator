# ChemLab Pro v2.1 Enhancement Tasks

## Serial Dilution Calculator Redesign
- [x] Change input fields from "dilution factor" to "final concentration"
- [x] Add inputs: Starting Concentration (C₁), Final Concentration (Cₙ), Number of Steps
- [x] Calculate dilution factor automatically: factor = (C₁/Cₙ)^(1/(steps-1))
- [x] Display the calculated dilution factor in results
- [x] Show concentration for each step
- [x] Update UI to show "Dilution Factor: X" as a result, not input

## Osmolarity Calculator - Custom Compounds
- [x] Add "Custom Compound" section with form
- [x] Input fields: Compound name, Dissociation factor (number of ions)
- [x] Save custom compounds to localStorage
- [x] Display list of custom compounds with edit/delete options
- [x] Add custom compounds to the compound selection dropdown
- [x] Persist custom compounds across sessions

## Osmolarity Calculator - Multi-Substance Summation
- [x] Add "Multi-Substance Calculator" mode/section
- [x] Allow adding multiple rows (compound + concentration)
- [x] Each row has: compound selector, concentration input, unit selector, remove button
- [x] "Add Another Substance" button to add more rows
- [x] Calculate individual osmolarity for each substance
- [x] Display total osmolarity as sum of all substances
- [x] Show breakdown table with each substance's contribution
- [x] Add to calculation history with all substances listed

## UI/UX Improvements
- [x] Ensure all new features match retro-futuristic aesthetic
- [x] Add proper validation and error messages
- [x] Update version to v2.1.0
