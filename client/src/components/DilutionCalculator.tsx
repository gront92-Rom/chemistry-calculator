/*
Design: Retro-futuristic dilution calculator
Formula: C₁ × V₁ = C₂ × V₂
*/

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Calculator } from "lucide-react";

type Target = "C1" | "V1" | "C2" | "V2";
type ConcentrationUnit = "mol/L" | "g/L" | "mg/mL";
type VolumeUnit = "L" | "mL" | "μL";

export default function DilutionCalculator() {
  const [target, setTarget] = useState<Target>("C2");
  const [c1, setC1] = useState<string>("5.0");
  const [v1, setV1] = useState<string>("50");
  const [c2, setC2] = useState<string>("");
  const [v2, setV2] = useState<string>("100");
  const [concUnit, setConcUnit] = useState<ConcentrationUnit>("mol/L");
  const [volUnit, setVolUnit] = useState<VolumeUnit>("mL");
  const [result, setResult] = useState<number | null>(null);

  const calculate = () => {
    const c1Val = parseFloat(c1);
    const v1Val = parseFloat(v1);
    const c2Val = parseFloat(c2);
    const v2Val = parseFloat(v2);

    let calculatedValue: number;

    switch (target) {
      case "C1":
        if (!isNaN(c2Val) && !isNaN(v1Val) && !isNaN(v2Val)) {
          calculatedValue = (c2Val * v2Val) / v1Val;
          setResult(parseFloat(calculatedValue.toFixed(4)));
        }
        break;
      case "V1":
        if (!isNaN(c1Val) && !isNaN(c2Val) && !isNaN(v2Val)) {
          calculatedValue = (c2Val * v2Val) / c1Val;
          setResult(parseFloat(calculatedValue.toFixed(4)));
        }
        break;
      case "C2":
        if (!isNaN(c1Val) && !isNaN(v1Val) && !isNaN(v2Val)) {
          calculatedValue = (c1Val * v1Val) / v2Val;
          setResult(parseFloat(calculatedValue.toFixed(4)));
        }
        break;
      case "V2":
        if (!isNaN(c1Val) && !isNaN(v1Val) && !isNaN(c2Val)) {
          calculatedValue = (c1Val * v1Val) / c2Val;
          setResult(parseFloat(calculatedValue.toFixed(4)));
        }
        break;
    }
  };

  return (
    <div className="space-y-6">
      {/* Formula Display */}
      <div className="border border-primary/50 bg-primary/10 p-4 text-center">
        <p className="text-primary font-bold text-lg mono-display neon-glow">
          C₁ × V₁ = C₂ × V₂
        </p>
      </div>

      {/* Target Selector */}
      <div className="border border-accent/50 bg-accent/10 p-4 space-y-3">
        <Label className="text-xs text-accent tracking-widest">CALCULATE:</Label>
        <div className="grid grid-cols-4 gap-2">
          {(["C1", "V1", "C2", "V2"] as Target[]).map((t) => (
            <button
              key={t}
              onClick={() => setTarget(t)}
              className={`py-3 px-2 border-2 font-bold text-sm transition-all ${
                target === t
                  ? "bg-accent text-accent-foreground border-accent"
                  : "bg-secondary/50 text-accent border-accent/30 hover:border-accent"
              }`}
              style={
                target === t
                  ? {
                      boxShadow: "0 0 10px var(--color-neon-orange)",
                    }
                  : {}
              }
            >
              {t === "C1" ? "C₁" : t === "C2" ? "C₂" : t === "V1" ? "V₁" : "V₂"}
            </button>
          ))}
        </div>
      </div>

      {/* Initial Solution (C₁, V₁) */}
      <div className="space-y-3">
        <Label className="text-xs text-primary tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 bg-primary rounded-full" />
          INITIAL SOLUTION (C₁, V₁)
        </Label>
        
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              type="number"
              value={c1}
              onChange={(e) => setC1(e.target.value)}
              disabled={target === "C1"}
              className="flex-1 bg-black border-2 border-primary/50 text-primary mono-display text-lg font-bold disabled:opacity-50"
              placeholder="C₁"
            />
            <Select value={concUnit} onValueChange={(v) => setConcUnit(v as ConcentrationUnit)}>
              <SelectTrigger className="w-32 bg-secondary border-2 border-primary/50 text-primary font-bold">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mol/L">mol/L</SelectItem>
                <SelectItem value="g/L">g/L</SelectItem>
                <SelectItem value="mg/mL">mg/mL</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex gap-2">
            <Input
              type="number"
              value={v1}
              onChange={(e) => setV1(e.target.value)}
              disabled={target === "V1"}
              className="flex-1 bg-black border-2 border-primary/50 text-primary mono-display text-lg font-bold disabled:opacity-50"
              placeholder="V₁"
            />
            <Select value={volUnit} onValueChange={(v) => setVolUnit(v as VolumeUnit)}>
              <SelectTrigger className="w-32 bg-secondary border-2 border-primary/50 text-primary font-bold">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="L">L</SelectItem>
                <SelectItem value="mL">mL</SelectItem>
                <SelectItem value="μL">μL</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Final Solution (C₂, V₂) */}
      <div className="space-y-3">
        <Label className="text-xs text-primary tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 bg-primary rounded-full" />
          FINAL SOLUTION (C₂, V₂)
        </Label>
        
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              type="number"
              value={c2}
              onChange={(e) => setC2(e.target.value)}
              disabled={target === "C2"}
              className="flex-1 bg-black border-2 border-primary/50 text-primary mono-display text-lg font-bold disabled:opacity-50"
              placeholder="C₂"
            />
            <div className="w-32 bg-secondary border-2 border-primary/50 text-primary font-bold flex items-center justify-center px-3">
              {concUnit}
            </div>
          </div>
          
          <div className="flex gap-2">
            <Input
              type="number"
              value={v2}
              onChange={(e) => setV2(e.target.value)}
              disabled={target === "V2"}
              className="flex-1 bg-black border-2 border-primary/50 text-primary mono-display text-lg font-bold disabled:opacity-50"
              placeholder="V₂"
            />
            <div className="w-32 bg-secondary border-2 border-primary/50 text-primary font-bold flex items-center justify-center px-3">
              {volUnit}
            </div>
          </div>
        </div>
      </div>

      {/* Calculate Button */}
      <Button
        onClick={calculate}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/80 font-bold text-sm tracking-widest py-6 neon-border"
      >
        <Calculator className="w-5 h-5 mr-2" />
        CALCULATE {target === "C1" ? "C₁" : target === "C2" ? "C₂" : target === "V1" ? "V₁" : "V₂"}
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
          <p className="text-xs text-terminal-green tracking-widest">
            {target === "C1" ? "C₁" : target === "C2" ? "C₂" : target === "V1" ? "V₁" : "V₂"} RESULT
          </p>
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
          <p className="text-lg text-terminal-green font-bold">
            {target === "C1" || target === "C2" ? concUnit : volUnit}
          </p>
        </div>
      )}
    </div>
  );
}
