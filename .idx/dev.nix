# To learn more about how to use Nix to configure your environment
# see: https://developers.google.com/idx/guides/customize-idx-env
{ pkgs, ... }: {
  # Which nixpkgs channel to use. Pinning to a stable channel ensures a reproducible environment.
  channel = "stable-25.05";

  # Use https://search.nixos.org/packages to find packages.
  # These packages are available in your workspace's terminal.
  packages = [
    pkgs.nodejs_22  # Provides Node.js and npm for building the extension.
  ];

  # Sets environment variables in the workspace.
  env = {};

  idx = {
    # Search for extensions on https://open-vsx.org/ and use "publisher.id".
    extensions = [
      "dbaeumer.vscode-eslint"    # Integrates ESLint for code quality.
      "esbenp.prettier-vscode"  # Provides automatic code formatting.
    ];

    # Workspace lifecycle hooks.
    workspace = {
      # Runs once when the workspace is first created.
      onCreate = {
        install-dependencies = "npm install";
      };
      # Runs every time the workspace is (re)started.
      onStart = {
        # The "watch" script automatically rebuilds the extension on file changes.
        watch-extension = "npm run watch";
      };
    };

    # Previews are not needed for Chrome extension development.
    previews = {
      enable = false;
    };
  };
}
