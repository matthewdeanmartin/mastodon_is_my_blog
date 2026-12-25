import { createRequire } from "node:module";

// Use Pack11ty's own dependency. fast-glob patterns require forward slashes,
// while Pack11ty 2.6.1 constructs them with Windows path.join().
const requirePluginDependency = createRequire(import.meta.resolve("eleventy-plugin-pack11ty"));
const glob = requirePluginDependency("fast-glob");

export default {
	async(pattern, options) {
		return glob.async(pattern.replaceAll("\\", "/"), options);
	},
};
