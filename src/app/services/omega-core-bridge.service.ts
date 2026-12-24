import { Injectable } from "@angular/core";
import { scoped } from '../../i18n/i18n';
import { AppUrl } from "../app-url";

const tr = scoped('app.services.omega_core_bridge');

/**
 * @interface OmegaEngineExports
 * @description Defines the structure for the exports provided by the Omega Engine Core,
 * including potential access to mathematical functions.
 */
export interface OmegaEngineExports {
  OmegaCore?: {
    EngineMath?: {
      /**
       * Calculates a transformation value based on input coordinates and scale.
       * @param x The x-coordinate.
       * @param y The y-coordinate.
       * @param scale The scaling factor.
       * @returns The calculated transformation result.
       */
      CalculateTransform: (x: number, y: number, scale: number) => number;
      /**
       * Pings the engine to check its status.
       * @returns A status string from the engine.
       */
      Ping: () => string;
    };
  };
  [key: string]: any;
}

/**
 * @class OmegaCoreBridgeService
 * @description Service responsible for bridging the Angular application environment
 * with the underlying .NET WebAssembly engine core. It handles the initialization
 * and exposure of engine functionalities.
 *
 * An experiment, which nothing calls now. Its files (`assets/wasm`, 36 MB) stay in the repository but
 * out of the build: to use it again, take `wasm/**` out of the `ignore` of the assets in `angular.json`.
 * @injectable
 * @providesIn root
 */
@Injectable({
  providedIn: "root",
})
export class OmegaCoreBridgeService {
  private dotNetExports: OmegaEngineExports | null = null;
  private isInitialized = false;

  /**
   * Initializes the .NET WebAssembly runtime and retrieves the assembly exports.
   * If already initialized, returns the existing exports immediately.
   * @returns A Promise that resolves to the OmegaEngineExports object.
   * @throws {Error} If the .NET WebAssembly runtime fails to initialize.
   */
  async initializeEngine(): Promise<OmegaEngineExports> {
    if (this.isInitialized && this.dotNetExports) {
      return this.dotNetExports;
    }

    try {
      const dotnetScriptUrl = AppUrl.to("assets/wasm/dotnet.js");

      // @ts-ignore
      const dotnetModule: any = await import(
        /* @vite-ignore */ dotnetScriptUrl
      );

      console.log("Initializing .NET WebAssembly Runtime...");

      const runtime = await dotnetModule.dotnet
        .withDiagnosticTracing(false)
        .withConfig({
          mainAssemblyName: "omega-engine-core.dll",
          resources: {
            jsModuleNative: { "dotnet.native.js": "" },
            jsModuleRuntime: { "dotnet.runtime.js": "" },
            wasmNative: { "dotnet.native.wasm": "" },
            assembly: {
              "omega-engine-core.dll": "",
              "System.Private.CoreLib.dll": "",
              "System.Runtime.InteropServices.JavaScript.dll": "",
              "System.Console.dll": "",
            },
            icu: {
              "icudt.dat": "",
            },
          },
        })
        .withResourceLoader(
          (type: string, name: string, defaultUri: string) => {
            return AppUrl.to(`assets/wasm/${name}`);
          },
        )
        .create();

      console.log(".NET Runtime Created successfully.");

      try {
        this.dotNetExports = await runtime.getAssemblyExports(
          "omega-engine-core.dll",
        );
      } catch (e) {
        console.warn("Fallback: Trying without .dll extension...");
        this.dotNetExports =
          await runtime.getAssemblyExports("omega-engine-core");
      }

      this.isInitialized = true;
      console.log(
        ".NET WebAssembly Runtime Fully Initialized!",
        this.dotNetExports,
      );
      return this.dotNetExports!;
    } catch (error) {
      console.error("Failed to initialize .NET WebAssembly runtime:", error);
      throw error;
    }
  }

  /**
   * Executes a test calculation by first initializing the engine and then calling
   * the CalculateTransform method if available.
   * @returns A Promise resolving to the result of the calculation or the exports object.
   */
  async runTestCalculation(): Promise<any> {
    const exports = await this.initializeEngine();
    console.log("Available C# Exports Object:", exports);

    if (exports.OmegaCore?.EngineMath) {
      const result = exports.OmegaCore.EngineMath.CalculateTransform(10, 20, 2);
      console.log("C# Compute Result:", result);
      return result;
    }

    return exports;
  }

  /**
   * Calculates a transformation value by invoking the engine's CalculateTransform method.
   * Ensures the engine is initialized before calling the method.
   * @param x The x-coordinate for the calculation.
   * @param y The y-coordinate for the calculation.
   * @param scale The scale factor for the calculation.
   * @returns A Promise resolving to the calculated transformation number.
   * @throws {Error} If the engine is initialized but the EngineMath functionality is not available.
   */
  async calculateTransform(
    x: number,
    y: number,
    scale: number,
  ): Promise<number> {
    const exports = await this.initializeEngine();
    if (exports.OmegaCore?.EngineMath) {
      return exports.OmegaCore.EngineMath.CalculateTransform(x, y, scale);
    }
    throw new Error(tr('error.engine_math_not_available'));
  }
}