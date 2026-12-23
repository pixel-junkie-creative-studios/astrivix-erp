import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HOOK_KEY = Symbol.for('astrivix.ts_extension_hook_registered');

export function registerTsExtensionHook() {
  if (globalThis[HOOK_KEY]) return;
  globalThis[HOOK_KEY] = true;

  registerHooks({
    resolve(specifier, context, nextResolve) {
      if (
        (specifier.startsWith('./') || specifier.startsWith('../')) &&
        !path.extname(specifier) &&
        context.parentURL?.startsWith('file:')
      ) {
        const parentDir = path.dirname(fileURLToPath(context.parentURL));
        const tsPath = path.resolve(parentDir, `${specifier}.ts`);
        if (existsSync(tsPath)) {
          return { url: pathToFileURL(tsPath).href, shortCircuit: true };
        }
        const indexTsPath = path.resolve(parentDir, specifier, 'index.ts');
        if (existsSync(indexTsPath)) {
          return { url: pathToFileURL(indexTsPath).href, shortCircuit: true };
        }
      }
      return nextResolve(specifier, context);
    },
  });
}

registerTsExtensionHook();
