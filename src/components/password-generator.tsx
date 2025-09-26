"use client";

import { useState, useEffect, useCallback } from "react";
import { Copy, Check, Lock, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";

const UPPERCASE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE_CHARS = "abcdefghijklmnopqrstuvwxyz";
const NUMBER_CHARS = "0123456789";
const SYMBOL_CHARS = "!@#$%^&*()_+{}[]:;\"'<>,.?/~`";
const AMBIGUOUS_CHARS = "lIOo10'‘";

type Strength = {
  level: "Weak" | "Medium" | "Strong" | "Very Strong";
  textColor: string;
  value: number;
};

export default function PasswordGenerator() {
  const [password, setPassword] = useState("");
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState({
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    excludeAmbiguous: false,
  });
  const [strength, setStrength] = useState<Strength>({ level: "Weak", textColor: "", value: 0 });
  const [copied, setCopied] = useState(false);

  const getRandomNumber = (max: number) => {
    if (typeof window !== 'undefined' && window.crypto) {
      const randomValues = new Uint32Array(1);
      window.crypto.getRandomValues(randomValues);
      return randomValues[0] % max;
    }
    return Math.floor(Math.random() * max);
  };
  
  const shuffleArray = <T,>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = getRandomNumber(i + 1);
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const generatePassword = useCallback(() => {
    let charPool = "";
    if (options.includeUppercase) charPool += UPPERCASE_CHARS;
    if (options.includeLowercase) charPool += LOWERCASE_CHARS;
    if (options.includeNumbers) charPool += NUMBER_CHARS;
    if (options.includeSymbols) charPool += SYMBOL_CHARS;

    if (options.excludeAmbiguous) {
      charPool = charPool.split('').filter(char => !AMBIGUOUS_CHARS.includes(char)).join('');
    }

    if (!charPool) {
        setPassword("");
        return;
    }

    const requiredChars: string[] = [];
    if (options.includeUppercase) requiredChars.push(UPPERCASE_CHARS[getRandomNumber(UPPERCASE_CHARS.length)]);
    if (options.includeLowercase) requiredChars.push(LOWERCASE_CHARS[getRandomNumber(LOWERCASE_CHARS.length)]);
    if (options.includeNumbers) requiredChars.push(NUMBER_CHARS[getRandomNumber(NUMBER_CHARS.length)]);
    if (options.includeSymbols) requiredChars.push(SYMBOL_CHARS[getRandomNumber(SYMBOL_CHARS.length)]);

    const remainingLength = length - requiredChars.length;
    let randomChars: string[] = [];
    if (remainingLength > 0) {
      for (let i = 0; i < remainingLength; i++) {
        randomChars.push(charPool[getRandomNumber(charPool.length)]);
      }
    }

    const generatedPasswordChars = shuffleArray([...requiredChars, ...randomChars]).slice(0, length);
    setPassword(generatedPasswordChars.join(""));
  }, [length, options]);

  const calculateStrength = useCallback((): Strength => {
    const charSetsCount = Object.values(options).filter(v => typeof v === 'boolean' && v).length - (options.excludeAmbiguous ? 1 : 0);

    if (length < 8 || charSetsCount < 2) return { level: 'Weak', textColor: 'text-red-500', value: 25 };
    if (length < 12 || charSetsCount < 3) return { level: 'Medium', textColor: 'text-orange-500', value: 50 };
    if (length < 16 || charSetsCount < 4) return { level: 'Strong', textColor: 'text-yellow-500', value: 75 };
    
    return { level: 'Very Strong', textColor: 'text-green-500', value: 100 };
  }, [length, options]);
  

  useEffect(() => {
    generatePassword();
  }, [length, options, generatePassword]);
  
  useEffect(() => {
    setStrength(calculateStrength());
  }, [password, calculateStrength]);

  const handleCopy = () => {
    if (password) {
      navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOptionChange = (option: keyof typeof options) => {
    setOptions(prev => ({ ...prev, [option]: !prev[option] }));
  };

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl font-bold">
          <Lock className="text-primary" />
          Passkey Forge
        </CardTitle>
        <CardDescription>
          Generate strong, secure, and random passwords.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="relative">
          <Input
            readOnly
            value={password}
            className="pr-10 text-lg font-mono tracking-wider h-12 text-center bg-muted"
            placeholder="Your password appears here"
            aria-label="Generated Password"
          />
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9"
            onClick={handleCopy}
            aria-label="Copy password"
          >
            {copied ? <Check className="h-5 w-5 text-green-500" /> : <Copy className="h-5 w-5" />}
          </Button>
        </div>
        <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
                <Label htmlFor="strength-meter">Password Strength</Label>
                <span className={`font-semibold ${strength.textColor}`}>{strength.level}</span>
            </div>
            <Progress id="strength-meter" value={strength.value} aria-label={`Password strength: ${strength.level}`} />
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="length-slider">Password Length</Label>
              <span className="font-mono text-primary font-semibold">{length}</span>
            </div>
            <Slider
              id="length-slider"
              min={8}
              max={128}
              step={1}
              value={[length]}
              onValueChange={(value) => setLength(value[0])}
              aria-label="Password Length Slider"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox id="uppercase" checked={options.includeUppercase} onCheckedChange={() => handleOptionChange("includeUppercase")} />
              <Label htmlFor="uppercase">Uppercase (A-Z)</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="lowercase" checked={options.includeLowercase} onCheckedChange={() => handleOptionChange("includeLowercase")} />
              <Label htmlFor="lowercase">Lowercase (a-z)</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="numbers" checked={options.includeNumbers} onCheckedChange={() => handleOptionChange("includeNumbers")} />
              <Label htmlFor="numbers">Numbers (0-9)</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="symbols" checked={options.includeSymbols} onCheckedChange={() => handleOptionChange("includeSymbols")} />
              <Label htmlFor="symbols">Symbols (!@#...)</Label>
            </div>
          </div>
          <div className="flex items-center space-x-2 pt-2">
            <Checkbox id="ambiguous" checked={options.excludeAmbiguous} onCheckedChange={() => handleOptionChange("excludeAmbiguous")} />
            <Label htmlFor="ambiguous">Exclude ambiguous characters (l, I, O, 0, 1)</Label>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button size="lg" className="w-full text-lg" onClick={generatePassword} variant="default">
          <RefreshCw className="mr-2 h-5 w-5" />
          Generate Password
        </Button>
      </CardFooter>
    </Card>
  );
}
