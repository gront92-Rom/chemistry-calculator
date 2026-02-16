/*
Design Philosophy: Retro-Futurism with 1980s Scientific Computing Aesthetic
Osmolarity Calculator - calculates osmolarity from salt concentrations considering ion dissociation
*/

import { useState } from "react";
import { useCalculationHistory } from "@/hooks/useCalculationHistory";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Calculator, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

interface Salt {
  formula: string;
  name: string;
  dissociationFactor: number;
  ions: string;
}

const salts: Salt[] = [
  { formula: "NaCl", name: "Sodium Chloride", dissociationFactor: 2, ions: "Na⁺ + Cl⁻" },
  { formula: "KCl", name: "Potassium Chloride", dissociationFactor: 2, ions: "K⁺ + Cl⁻" },
  { formula: "CaCl₂", name: "Calcium Chloride", dissociationFactor: 3, ions: "Ca²⁺ + 2Cl⁻" },
  { formula: "MgSO₄", name: "Magnesium Sulfate", dissociationFactor: 2, ions: "Mg²⁺ + SO₄²⁻" },
  { formula: "MgCl₂", name: "Magnesium Chloride", dissociationFactor: 3, ions: "Mg²⁺ + 2Cl⁻" },
  { formula: "NaHCO₃", name: "Sodium Bicarbonate", dissociationFactor: 2, ions: "Na⁺ + HCO₃⁻" },
  { formula: "Na₂HPO₄", name: "Disodium Phosphate", dissociationFactor: 3, ions: "2Na⁺ + HPO₄²⁻" },
  { formula: "KH₂PO₄", name: "Monopotassium Phosphate", dissociationFactor: 2, ions: "K⁺ + H₂PO₄⁻" },
  { formula: "Glucose", name: "D-Glucose", dissociationFactor: 1, ions: "No dissociation" },
  { formula: "Urea", name: "Urea", dissociationFactor: 1, ions: "No dissociation" },
];

type ConcentrationUnit = "mol/L" | "mmol/L" | "mM";

export default function Osmolarity() {
  const { addEntry } = useCalculationHistory();
  const [selectedSalt, setSelectedSalt] = useState<string>("NaCl");
  const [concentration, setConcentration] = useState<string>("154");
  const [concentrationUnit, setConcentrationUnit] = useState<ConcentrationUnit>("mmol/L");
  const [result, setResult] = useState<number | null>(null);

  const calculateOsmolarity = () => {
    const concValue = parseFloat(concentration);
    if (isNaN(concValue)) return;

    const salt = salts.find(s => s.formula === selectedSalt);
    if (!salt) return;

    // Convert to mmol/L
    let concInMmol = concValue;
    if (concentrationUnit === "mol/L") {
      concInMmol = concValue * 1000;
    }

    // Calculate osmolarity
    const osmolarity = concInMmol * salt.dissociationFactor;
    const resultValue = parseFloat(osmolarity.toFixed(2));
    setResult(resultValue);
    
    // Add to history
    addEntry({
      type: "osmolarity",
      inputs: { salt: selectedSalt, concentration: concValue, unit: concentrationUnit },
      result: `${resultValue} mOsm/L (${salt.formula})`
    });
  };

  const currentSalt = salts.find(s => s.formula === selectedSalt);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background grid pattern */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(0, 255, 255, 0.1) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0, 255, 255, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      />
      
      {/* Scan-line overlay */}
      <div className="scanlines absolute inset-0 pointer-events-none" />
      
      <div className="relative z-10">
        {/* Header */}
        <header className="border-b-2 border-primary bg-card/80 backdrop-blur-sm">
          <div className="container py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Calculator className="w-12 h-12 text-primary neon-glow" />
                <div>
                  <h1 className="text-4xl font-bold text-primary neon-glow">
                    CHEMLAB PRO
                  </h1>
                  <p className="text-sm text-muted-foreground tracking-widest">
                    OSMOLARITY CALCULATOR
                  </p>
                </div>
              </div>
              
              <Link href="/">
                <Button className="bg-secondary hover:bg-secondary/80 text-primary border-2 border-primary/50 font-bold">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  BACK TO MAIN
                </Button>
              </Link>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container py-8">
          <div className="max-w-3xl mx-auto">
            <div className="border-2 border-primary bg-card/80 backdrop-blur-sm neon-border p-8 scanlines">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-3 h-3 bg-primary rounded-full neon-glow" />
                <h2 className="text-xl font-bold text-primary tracking-wider">
                  OSMOLARITY CALCULATOR
                </h2>
              </div>

              <div className="space-y-6">
                {/* Formula Display */}
                <div className="border border-primary/50 bg-primary/10 p-4 text-center">
                  <p className="text-primary font-bold text-lg mono-display neon-glow">
                    OSMOLARITY (mOsm/L) = CONCENTRATION × DISSOCIATION FACTOR
                  </p>
                </div>

                {/* Salt Selection */}
                <div className="space-y-2">
                  <Label className="text-xs text-primary tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full" />
                    SELECT COMPOUND
                  </Label>
                  <Select value={selectedSalt} onValueChange={setSelectedSalt}>
                    <SelectTrigger className="w-full bg-black border-2 border-primary/50 text-primary font-bold text-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {salts.map((salt) => (
                        <SelectItem key={salt.formula} value={salt.formula}>
                          {salt.formula} - {salt.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Dissociation Info */}
                {currentSalt && (
                  <div className="border border-accent/50 bg-accent/10 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-accent tracking-widest">DISSOCIATION:</span>
                      <span className="text-accent font-bold mono-display">{currentSalt.ions}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-accent tracking-widest">FACTOR:</span>
                      <span className="text-accent font-bold mono-display text-2xl">
                        {currentSalt.dissociationFactor}
                      </span>
                    </div>
                  </div>
                )}

                {/* Concentration Input */}
                <div className="space-y-2">
                  <Label className="text-xs text-primary tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full" />
                    CONCENTRATION
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={concentration}
                      onChange={(e) => setConcentration(e.target.value)}
                      className="flex-1 bg-black border-2 border-primary/50 text-primary mono-display text-lg font-bold focus:border-primary focus:ring-primary"
                      placeholder="0.00"
                    />
                    <Select value={concentrationUnit} onValueChange={(v) => setConcentrationUnit(v as ConcentrationUnit)}>
                      <SelectTrigger className="w-40 bg-secondary border-2 border-primary/50 text-primary font-bold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mol/L">mol/L</SelectItem>
                        <SelectItem value="mmol/L">mmol/L</SelectItem>
                        <SelectItem value="mM">mM</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Calculate Button */}
                <Button
                  onClick={calculateOsmolarity}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/80 font-bold text-sm tracking-widest py-6 neon-border"
                >
                  <Calculator className="w-5 h-5 mr-2" />
                  CALCULATE OSMOLARITY
                </Button>

                {/* Result Display */}
                {result !== null && (
                  <div className="border-2 border-terminal-green bg-terminal-green/10 p-6 space-y-2 animate-in fade-in duration-300"
                    style={{
                      boxShadow: `
                        0 0 10px var(--color-terminal-green),
                        inset 0 0 10px var(--color-terminal-green)
                      `
                    }}
                  >
                    <p className="text-xs text-terminal-green tracking-widest">OSMOLARITY RESULT</p>
                    <p className="text-5xl font-bold mono-display text-terminal-green"
                      style={{
                        textShadow: `
                          0 0 10px var(--color-terminal-green),
                          0 0 20px var(--color-terminal-green)
                        `
                      }}
                    >
                      {result}
                    </p>
                    <p className="text-lg text-terminal-green font-bold">mOsm/L</p>
                    {currentSalt && (
                      <p className="text-xs text-terminal-green/70 mt-3">
                        {currentSalt.formula} dissociates into {currentSalt.dissociationFactor} particle{currentSalt.dissociationFactor > 1 ? 's' : ''} per molecule
                      </p>
                    )}
                  </div>
                )}

                {/* Info Box */}
                <div className="border border-primary/30 bg-card/50 p-4 space-y-2">
                  <p className="text-xs text-primary tracking-widest">ABOUT OSMOLARITY</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Osmolarity measures the total concentration of all solute particles in a solution. 
                    When salts dissolve, they dissociate into ions, increasing the effective particle count. 
                    For example, NaCl dissociates into Na⁺ and Cl⁻, doubling the osmolarity compared to its molar concentration.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t-2 border-primary bg-card/80 backdrop-blur-sm mt-12">
          <div className="container py-4">
            <p className="text-center text-xs text-muted-foreground tracking-widest">
              CHEMLAB PRO v2.0 | OSMOLARITY CALCULATOR | © 2026
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
