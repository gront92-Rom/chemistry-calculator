/*
Design Philosophy: Retro-Futurism with 1980s Scientific Computing Aesthetic
Osmolarity Calculator - calculates osmolarity from salt concentrations considering ion dissociation
*/

import { useState } from "react";
import { useCalculationHistory } from "@/hooks/useCalculationHistory";
import { useCustomCompounds } from "@/hooks/useCustomCompounds";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { ArrowLeft, Plus, Trash2, Edit2, Check, X } from "lucide-react";

const DEFAULT_SALTS = [
  { formula: "NaCl", name: "Sodium Chloride", dissociationFactor: 2, ions: "Na⁺ + Cl⁻" },
  { formula: "KCl", name: "Potassium Chloride", dissociationFactor: 2, ions: "K⁺ + Cl⁻" },
  { formula: "CaCl₂", name: "Calcium Chloride", dissociationFactor: 3, ions: "Ca²⁺ + 2Cl⁻" },
  { formula: "MgSO₄", name: "Magnesium Sulfate", dissociationFactor: 2, ions: "Mg²⁺ + SO₄²⁻" },
  { formula: "NaHCO₃", name: "Sodium Bicarbonate", dissociationFactor: 2, ions: "Na⁺ + HCO₃⁻" },
  { formula: "Na₂HPO₄", name: "Disodium Phosphate", dissociationFactor: 3, ions: "2Na⁺ + HPO₄²⁻" },
  { formula: "Glucose", name: "D-Glucose", dissociationFactor: 1, ions: "Non-dissociating" },
];

type ConcentrationUnit = "mol/L" | "mmol/L" | "mM";

interface SubstanceRow {
  id: string;
  compound: string;
  concentration: string;
  unit: ConcentrationUnit;
}

export default function Osmolarity() {
  const { addEntry } = useCalculationHistory();
  const { compounds: customCompounds, addCompound, deleteCompound } = useCustomCompounds();

  // Single substance calculator state
  const [selectedSalt, setSelectedSalt] = useState<string>("NaCl");
  const [concentration, setConcentration] = useState<string>("154");
  const [concentrationUnit, setConcentrationUnit] = useState<ConcentrationUnit>("mmol/L");
  const [result, setResult] = useState<number | null>(null);

  // Multi-substance calculator state
  const [substances, setSubstances] = useState<SubstanceRow[]>([
    { id: "1", compound: "NaCl", concentration: "140", unit: "mmol/L" }
  ]);
  const [multiResult, setMultiResult] = useState<{ compound: string; osmolarity: number; formula: string }[]>([]);
  const [totalOsmolarity, setTotalOsmolarity] = useState<number | null>(null);

  // Custom compound form state
  const [newCompoundName, setNewCompoundName] = useState<string>("");
  const [newCompoundFormula, setNewCompoundFormula] = useState<string>("");
  const [newCompoundFactor, setNewCompoundFactor] = useState<string>("1");

  // Get all available compounds (default + custom)
  const allCompounds = [
    ...DEFAULT_SALTS,
    ...customCompounds.map(c => ({
      formula: c.formula,
      name: c.name,
      dissociationFactor: c.dissociationFactor,
      ions: `${c.dissociationFactor} ions`,
      isCustom: true,
      id: c.id
    }))
  ];

  const calculateSingle = () => {
    const salt = allCompounds.find(s => s.formula === selectedSalt);
    if (!salt) return;

    const concValue = parseFloat(concentration);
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

  const calculateMulti = () => {
    const results: { compound: string; osmolarity: number; formula: string }[] = [];
    let total = 0;

    substances.forEach(sub => {
      const compound = allCompounds.find(c => c.formula === sub.compound);
      if (!compound) return;

      const concValue = parseFloat(sub.concentration);
      if (isNaN(concValue)) return;

      let concInMmol = concValue;
      if (sub.unit === "mol/L") {
        concInMmol = concValue * 1000;
      }

      const osmolarity = concInMmol * compound.dissociationFactor;
      results.push({
        compound: compound.name,
        formula: compound.formula,
        osmolarity: parseFloat(osmolarity.toFixed(2))
      });
      total += osmolarity;
    });

    setMultiResult(results);
    setTotalOsmolarity(parseFloat(total.toFixed(2)));

    // Add to history
    addEntry({
      type: "multi_osmolarity",
      inputs: { substances: substances.length },
      result: `Total: ${parseFloat(total.toFixed(2))} mOsm/L (${substances.length} substances)`
    });
  };

  const addSubstance = () => {
    setSubstances(prev => [
      ...prev,
      { id: Date.now().toString(), compound: "NaCl", concentration: "", unit: "mmol/L" }
    ]);
  };

  const removeSubstance = (id: string) => {
    setSubstances(prev => prev.filter(s => s.id !== id));
  };

  const updateSubstance = (id: string, field: keyof SubstanceRow, value: string) => {
    setSubstances(prev =>
      prev.map(s => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  const handleAddCustomCompound = () => {
    if (!newCompoundName || !newCompoundFormula || !newCompoundFactor) return;
    
    const factor = parseInt(newCompoundFactor);
    if (factor < 1) return;

    addCompound({
      name: newCompoundName,
      formula: newCompoundFormula,
      dissociationFactor: factor
    });

    // Reset form
    setNewCompoundName("");
    setNewCompoundFormula("");
    setNewCompoundFactor("1");
  };

  const currentSalt = allCompounds.find(s => s.formula === selectedSalt);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background grid */}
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
              <div>
                <h1 className="text-3xl font-bold text-primary tracking-wider neon-glow font-mono">
                  CHEMLAB PRO
                </h1>
                <p className="text-sm text-primary/70 tracking-widest mt-1">OSMOLARITY CALCULATOR</p>
              </div>
              <Link href="/">
                <Button 
                  variant="outline"
                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground font-mono tracking-wider"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  BACK TO MAIN
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="container py-8">
          <Tabs defaultValue="single" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-card/50 mb-6">
              <TabsTrigger 
                value="single"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:neon-glow font-bold text-xs tracking-wider"
              >
                SINGLE
              </TabsTrigger>
              <TabsTrigger 
                value="multi"
                className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground font-bold text-xs tracking-wider"
              >
                MULTI-SUBSTANCE
              </TabsTrigger>
              <TabsTrigger 
                value="custom"
                className="data-[state=active]:bg-success data-[state=active]:text-success-foreground font-bold text-xs tracking-wider"
              >
                CUSTOM COMPOUNDS
              </TabsTrigger>
            </TabsList>

            {/* Single Substance Calculator */}
            <TabsContent value="single">
              <div className="max-w-2xl mx-auto border-2 border-primary bg-card/80 backdrop-blur-sm p-8 scanlines">
                <h2 className="text-xl font-bold text-primary tracking-wider mb-6 flex items-center gap-3">
                  <div className="w-3 h-3 bg-primary rounded-full animate-pulse neon-glow" />
                  OSMOLARITY CALCULATOR
                </h2>

                {/* Formula */}
                <div className="mb-6 p-4 bg-primary/10 border border-primary rounded text-center">
                  <p className="text-primary font-mono tracking-wider neon-glow">
                    OSMOLARITY (mOsm/L) = CONCENTRATION × DISSOCIATION FACTOR
                  </p>
                </div>

                {/* Compound Selection */}
                <div className="mb-4">
                  <Label className="text-primary text-xs tracking-wider mb-2 block">● SELECT COMPOUND</Label>
                  <Select value={selectedSalt} onValueChange={setSelectedSalt}>
                    <SelectTrigger className="bg-background/50 border-primary text-primary font-mono">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {allCompounds.map(salt => (
                        <SelectItem key={salt.formula} value={salt.formula}>
                          {salt.formula} - {salt.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Dissociation Info */}
                  {currentSalt && (
                    <div className="mt-3 p-3 bg-card/50 border border-accent/30 rounded">
                      <p className="text-xs text-accent/70 tracking-wider">DISSOCIATION:</p>
                      <p className="text-accent font-mono mt-1">{currentSalt.ions}</p>
                      <p className="text-xs text-accent/70 tracking-wider mt-2">FACTOR:</p>
                      <p className="text-2xl font-bold text-accent font-mono">{currentSalt.dissociationFactor}</p>
                    </div>
                  )}
                </div>

                {/* Concentration Input */}
                <div className="mb-6">
                  <Label className="text-primary text-xs tracking-wider mb-2 block">● CONCENTRATION</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={concentration}
                      onChange={(e) => setConcentration(e.target.value)}
                      className="bg-background/50 border-primary text-primary font-mono"
                    />
                    <Select value={concentrationUnit} onValueChange={(v) => setConcentrationUnit(v as ConcentrationUnit)}>
                      <SelectTrigger className="bg-background/50 border-primary text-primary font-mono">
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
                  onClick={calculateSingle}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold tracking-wider neon-glow mb-6"
                  style={{
                    boxShadow: `
                      0 0 10px var(--color-cyan),
                      0 0 20px var(--color-cyan),
                      inset 0 0 10px var(--color-cyan)
                    `
                  }}
                >
                  ⚗️ CALCULATE OSMOLARITY
                </Button>

                {/* Result */}
                {result !== null && (
                  <div className="p-6 bg-card border-2 border-success rounded">
                    <p className="text-xs text-success/70 tracking-wider mb-2">OSMOLARITY RESULT</p>
                    <p className="text-5xl font-bold text-success font-mono tracking-wider neon-glow-green">
                      {result}
                    </p>
                    <p className="text-success font-mono mt-2">mOsm/L</p>
                    {currentSalt && (
                      <p className="text-xs text-success/70 mt-3">
                        {currentSalt.formula} dissociates into {currentSalt.dissociationFactor} particles per molecule
                      </p>
                    )}
                  </div>
                )}

                {/* About Osmolarity */}
                <div className="mt-6 p-4 bg-card/30 border border-primary/30 rounded">
                  <p className="text-xs text-primary/70 tracking-wider mb-2">ABOUT OSMOLARITY</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Osmolarity measures the total concentration of all solute particles in a solution.
                    When salts dissolve, they dissociate into ions, increasing the effective particle
                    count. For example, NaCl dissociates into Na⁺ and Cl⁻, doubling the osmolarity
                    compared to its molar concentration.
                  </p>
                </div>
              </div>
            </TabsContent>

            {/* Multi-Substance Calculator */}
            <TabsContent value="multi">
              <div className="max-w-3xl mx-auto border-2 border-accent bg-card/80 backdrop-blur-sm p-8 scanlines">
                <h2 className="text-xl font-bold text-accent tracking-wider mb-6 flex items-center gap-3">
                  <div className="w-3 h-3 bg-accent rounded-full animate-pulse" 
                    style={{ boxShadow: '0 0 10px var(--color-neon-orange)' }}
                  />
                  MULTI-SUBSTANCE OSMOLARITY
                </h2>

                <p className="text-xs text-muted-foreground mb-6">
                  Calculate total osmolarity from multiple dissolved substances
                </p>

                {/* Substance Rows */}
                <div className="space-y-3 mb-6">
                  {substances.map((sub, index) => (
                    <div key={sub.id} className="p-4 bg-card/50 border border-accent/30 rounded">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-accent font-mono font-bold">#{index + 1}</span>
                        {substances.length > 1 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeSubstance(sub.id)}
                            className="ml-auto text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-3 gap-3">
                        <Select 
                          value={sub.compound} 
                          onValueChange={(v) => updateSubstance(sub.id, "compound", v)}
                        >
                          <SelectTrigger className="bg-background/50 border-accent/50 text-accent font-mono">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {allCompounds.map(c => (
                              <SelectItem key={c.formula} value={c.formula}>
                                {c.formula}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <Input
                          type="number"
                          placeholder="Conc."
                          value={sub.concentration}
                          onChange={(e) => updateSubstance(sub.id, "concentration", e.target.value)}
                          className="bg-background/50 border-accent/50 text-accent font-mono"
                        />

                        <Select 
                          value={sub.unit} 
                          onValueChange={(v) => updateSubstance(sub.id, "unit", v as ConcentrationUnit)}
                        >
                          <SelectTrigger className="bg-background/50 border-accent/50 text-accent font-mono">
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
                  ))}
                </div>

                {/* Add Substance Button */}
                <Button
                  variant="outline"
                  onClick={addSubstance}
                  className="w-full mb-6 border-accent text-accent hover:bg-accent hover:text-accent-foreground"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  ADD ANOTHER SUBSTANCE
                </Button>

                {/* Calculate Button */}
                <Button 
                  onClick={calculateMulti}
                  className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-bold tracking-wider mb-6"
                  style={{
                    boxShadow: `
                      0 0 10px var(--color-neon-orange),
                      0 0 20px var(--color-neon-orange),
                      inset 0 0 10px var(--color-neon-orange)
                    `
                  }}
                >
                  🧪 CALCULATE TOTAL OSMOLARITY
                </Button>

                {/* Results */}
                {multiResult.length > 0 && (
                  <div className="p-6 bg-card border-2 border-success rounded">
                    <p className="text-xs text-success/70 tracking-wider mb-4">BREAKDOWN</p>
                    <div className="space-y-2 mb-6">
                      {multiResult.map((res, i) => (
                        <div key={i} className="flex justify-between items-center p-3 bg-background/50 border border-success/30 rounded">
                          <span className="text-success font-mono">{res.formula}</span>
                          <span className="text-success font-mono">{res.osmolarity} mOsm/L</span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t-2 border-success/30 pt-4">
                      <p className="text-xs text-success/70 tracking-wider mb-2">TOTAL OSMOLARITY</p>
                      <p className="text-5xl font-bold text-success font-mono tracking-wider neon-glow-green">
                        {totalOsmolarity}
                      </p>
                      <p className="text-success font-mono mt-2">mOsm/L</p>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Custom Compounds */}
            <TabsContent value="custom">
              <div className="max-w-2xl mx-auto border-2 border-success bg-card/80 backdrop-blur-sm p-8 scanlines">
                <h2 className="text-xl font-bold text-success tracking-wider mb-6 flex items-center gap-3 neon-glow-green">
                  <div className="w-3 h-3 bg-success rounded-full animate-pulse" 
                    style={{ boxShadow: '0 0 10px var(--color-terminal-green)' }}
                  />
                  CUSTOM COMPOUNDS
                </h2>

                {/* Add New Compound Form */}
                <div className="mb-8 p-6 bg-card/50 border border-success/30 rounded">
                  <p className="text-xs text-success/70 tracking-wider mb-4">ADD NEW COMPOUND</p>
                  
                  <div className="space-y-4">
                    <div>
                      <Label className="text-success text-xs tracking-wider mb-2 block">COMPOUND NAME</Label>
                      <Input
                        placeholder="e.g., Tris Buffer"
                        value={newCompoundName}
                        onChange={(e) => setNewCompoundName(e.target.value)}
                        className="bg-background/50 border-success/50 text-success font-mono"
                      />
                    </div>

                    <div>
                      <Label className="text-success text-xs tracking-wider mb-2 block">FORMULA</Label>
                      <Input
                        placeholder="e.g., C₄H₁₁NO₃"
                        value={newCompoundFormula}
                        onChange={(e) => setNewCompoundFormula(e.target.value)}
                        className="bg-background/50 border-success/50 text-success font-mono"
                      />
                    </div>

                    <div>
                      <Label className="text-success text-xs tracking-wider mb-2 block">DISSOCIATION FACTOR (Number of ions)</Label>
                      <Input
                        type="number"
                        placeholder="1"
                        value={newCompoundFactor}
                        onChange={(e) => setNewCompoundFactor(e.target.value)}
                        className="bg-background/50 border-success/50 text-success font-mono"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        How many particles does this compound produce in solution?
                      </p>
                    </div>

                    <Button
                      onClick={handleAddCustomCompound}
                      className="w-full bg-success hover:bg-success/90 text-success-foreground font-bold tracking-wider neon-glow-green"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      ADD COMPOUND
                    </Button>
                  </div>
                </div>

                {/* Custom Compounds List */}
                <div>
                  <p className="text-xs text-success/70 tracking-wider mb-4">SAVED CUSTOM COMPOUNDS</p>
                  
                  {customCompounds.length === 0 ? (
                    <div className="p-6 bg-card/30 border border-success/20 rounded text-center">
                      <p className="text-muted-foreground text-sm">No custom compounds yet</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {customCompounds.map(compound => (
                        <div 
                          key={compound.id}
                          className="p-4 bg-card/50 border border-success/30 rounded flex items-center justify-between"
                        >
                          <div>
                            <p className="text-success font-mono font-bold">{compound.formula}</p>
                            <p className="text-xs text-success/70">{compound.name}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Dissociation factor: {compound.dissociationFactor}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteCompound(compound.id)}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </main>

        {/* Footer */}
        <footer className="border-t-2 border-primary bg-card/80 backdrop-blur-sm mt-12">
          <div className="container py-4">
            <p className="text-center text-xs text-muted-foreground tracking-widest">
              CHEMLAB PRO v2.2 | OSMOLARITY CALCULATOR | © 2026
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
