"use client";

import { Input } from "./ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";

type SearchInputProps = {
  input: string;
  limit: number;
  onInputChange: (value: string) => void;
  onLimitChange: (value: number) => void;
  onRun: () => void;
  isLoading: boolean;
};

const SearchInput = ({
  input,
  limit,
  onInputChange,
  onLimitChange,
  onRun,
  isLoading,
}: SearchInputProps) => {
  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>Search News</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <Input
          aria-label="Search news"
          placeholder="E.g., latest AI news, sports updates, tech trends..."
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          disabled={isLoading}
          className="text-base"
        />

        <div className="flex items-center gap-2">
          <label
            htmlFor="results-limit"
            className="text-sm text-gray-600 whitespace-nowrap"
          >
            Results limit:
          </label>

          <select
            id="results-limit"
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            disabled={isLoading}
            className="border rounded px-3 py-1 text-sm"
          >
            {Array.from({ length: 10 }, (_, index) => index + 1).map(
              (value) => (
                <option key={value} value={value}>
                  {value} {value === 1 ? "result" : "results"}
                </option>
              ),
            )}
          </select>
        </div>

        <Button
          onClick={onRun}
          disabled={isLoading || !input.trim()}
          className="w-full"
        >
          {isLoading ? "Running..." : "Run Agents"}
        </Button>
      </CardContent>
    </Card>
  );
};

export default SearchInput;
