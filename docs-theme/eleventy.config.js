import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";

// Pack11ty 2.6.1 imports absolute filesystem paths instead of file URLs.
// Limit the Windows compatibility shim to imports originating in that plugin.
if (process.platform === "win32") {
	registerHooks({
		resolve(specifier, context, nextResolve) {
			if (
				specifier === "fast-glob" &&
				context.conditions.includes("import") &&
				context.parentURL?.endsWith("/eleventy-plugin-pack11ty/eleventy-plugin-pack11ty.js")
			) {
				return nextResolve(new URL("./pack11ty-glob.mjs", import.meta.url).href, context);
			}
			if (
				context.parentURL?.includes("/node_modules/eleventy-plugin-pack11ty/") &&
				/^[A-Za-z]:[\\/]/.test(specifier)
			) {
				specifier = pathToFileURL(specifier).href;
			}
			return nextResolve(specifier, context);
		},
	});
}

const { default: eleventyPluginPack11ty } = await import("eleventy-plugin-pack11ty");

const isProd = process.env.ELEVENTY_RUN_MODE === "build";

export default async function (eleventyConfig) {
	// ------------------------------------------------------------------------
	// Plugins
	// ------------------------------------------------------------------------

	const { responsiverConfig } = await import(
		new URL("./src/_11ty/images-responsiver-config.js", import.meta.url)
	);

	const pack11tyConfig = {
		responsiver: isProd && responsiverConfig,
		minifyHtml: isProd,
		markdown: {
			firstLevel: 2,
			containers: ["success", "warning", "error"],
		},
	};

	eleventyConfig.addPlugin(eleventyPluginPack11ty, pack11tyConfig);

	eleventyConfig.setDataDeepMerge(true);
	eleventyConfig.setQuietMode(true);

	eleventyConfig.setWatchJavaScriptDependencies(false);

	return {
		templateFormats: ["md", "njk"],

		markdownTemplateEngine: "njk",
		htmlTemplateEngine: "njk",
		dataTemplateEngine: "njk",
		dir: {
			output: "_site",
			input: "src",
			includes: "_includes",
			layouts: "_layouts",
			data: "_data",
		},
	};
}
