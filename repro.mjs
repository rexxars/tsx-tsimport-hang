import { tsImport } from "tsx/esm/api";

for (let i = 1; i <= 6; i += 1) {
  const result = await tsImport("./bad.ts", import.meta.url).then(
    () => "resolved",
    (error) => `rejected (${error.code})`,
  );
  console.log(`call ${i}: ${result}`);
}
console.log("DONE");
