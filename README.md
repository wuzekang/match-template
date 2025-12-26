# Match Template Plugin

A Figma plugin for template matching that automatically aligns material images to match template positions.

## Features

- **Automatic Template Detection**: Automatically identifies the template image (largest selected node)
- **Multi-Material Support**: Match multiple material images against a template simultaneously
- **Visual Alignment**: Automatically positions material images based on template matching results
- **Performance Metrics**: Shows matching success rate, similarity scores, and processing time

## How to Use

1. Select at least two nodes in Figma (the largest one will be used as the template, others as materials)
2. Run the plugin from the Plugins menu
3. The plugin will automatically:
   - Export template and material images
   - Perform template matching using computer vision algorithms
   - Align material images to their matched positions
4. View matching results including success rate and similarity scores

## Development Setup

Below are the steps to get your plugin running. You can also find instructions at:

  https://www.figma.com/plugin-docs/plugin-quickstart-guide/

This plugin template uses Typescript and NPM, two standard tools in creating JavaScript applications.

First, download Node.js which comes with NPM. This will allow you to install TypeScript and other
libraries. You can find the download link here:

  https://nodejs.org/en/download/

Next, install TypeScript using the command:

  npm install -g typescript

Finally, in the directory of your plugin, get the latest type definitions for the plugin API by running:

  npm install --save-dev @figma/plugin-typings

If you are familiar with JavaScript, TypeScript will look very familiar. In fact, valid JavaScript code
is already valid Typescript code.

TypeScript adds type annotations to variables. This allows code editors such as Visual Studio Code
to provide information about the Figma API while you are writing code, as well as help catch bugs
you previously didn't notice.

For more information, visit https://www.typescriptlang.org/

Using TypeScript requires a compiler to convert TypeScript (code.ts) into JavaScript (code.js)
for the browser to run.

We recommend writing TypeScript code using Visual Studio code:

1. Download Visual Studio Code if you haven't already: https://code.visualstudio.com/.
2. Open this directory in Visual Studio Code.
3. Compile TypeScript to JavaScript: Run the "Terminal > Run Build Task..." menu item,
    then select "npm: watch". You will have to do this again every time
    you reopen Visual Studio Code.

That's it! Visual Studio Code will regenerate the JavaScript file every time you save.

## Technical Details

- **Supported Node Types**: Rectangle, Frame, Component, Instance, Vector
- **Matching Algorithm**: Template matching using OpenCV.js
- **Image Format**: PNG export with 1x scale
- **Result Metrics**: Similarity percentage, processing duration, success count

## License

MIT
