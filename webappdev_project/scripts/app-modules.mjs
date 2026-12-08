// Lets a plain Node script import the app's models from src/models and helpers from src/lib. Next.js resolves
// "./file" without an extension and provides "server-only"; Node on its own does not.
export async function resolve(specifier, context, nextResolve) {
  if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    if (error.code !== "ERR_MODULE_NOT_FOUND" && error.code !== "ERR_UNSUPPORTED_DIR_IMPORT") throw error;
    return nextResolve(`${specifier}.js`, context);
  }
}
