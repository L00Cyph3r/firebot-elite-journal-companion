import {
    Plugin
} from "@crowbartools/firebot-types";

class Updater {
    private plugin: Plugin;

    constructor(plugin: Plugin) {
        this.plugin = plugin;
        this.plugin.manifest.repo
    }

    private getLatestVersion(): Promise<string> {
        return fetch(`${this.plugin.manifest.repo}/releases/latest`, {
            headers: {
                'Accept': 'application/json'
            }
        })
            .then(response => response.json())
            .then(data => data.tag_name);
    }

    private getCurrentVersion(): string {
        return this.plugin.manifest.version;
    }

    private async isUpdateAvailable(): Promise<boolean> {
        let latest = await this.getLatestVersion();
        let current = this.getCurrentVersion();

        return latest !== current;
    }
}