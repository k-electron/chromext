# To learn more about how to use Nix to configure your environment
# see: https://developers.google.com/idx/guides/customize-idx-env
{ pkgs, ... }: {
  # Which nixpkgs channel to use.
  channel = "stable-25.05"; # or "unstable"

  # Use https://search.nixos.org/packages to find packages
  # These packages are available in your workspace's terminal.
  packages = [
    pkgs.nodejs_22  # Provides Node.js and npm for building the extension.
    pkgs.unzip      # A useful utility for inspecting packed Chrome extension files (.crx).
  ];

  # Sets environment variables in the workspace.
  env = {};

  idx = {
    # Search for extensions on https://open-vsx.org/ and use "publisher.id".
    # These extensions are automatically installed in your workspace.
    extensions = [
      "dbaeumer.vscode-eslint"    # Integrates ESLint for code quality.
      "esbenp.prettier-vscode"  # Provides automatic code formatting.
      "google.gemini-cli-vscode-ide-companion"
    ];

    # Workspace lifecycle hooks.
    # These commands run automatically at different stages of the workspace lifecycle.
    workspace = {
      # Runs once when the workspace is first created.
      onCreate = {
        npm-install = "npm install"; # Installs dependencies from package.json.
      };
      # Runs every time the workspace is (re)started.
      onStart = {
        # The "watch" script will automatically rebuild the extension
        # whenever you save a file. This provides a fast feedback loop.
        watch-extension = "npm run watch";
      };
    };

    # Previews are not typically needed for Chrome extension development,
    # as you'll be loading the extension directly into the browser.
    previews = {
      enable = false;
    };
  };
}
