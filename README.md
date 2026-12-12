# DSH Subagent Model Info

See the model and reasoning effort recorded for each DeepSeek Harness subagent without opening logs or switching models.

> **Model** gpt-6-luna &nbsp; · &nbsp; **Reasoning effort** High (high)

## Where to find it

Open a subagent conversation in the right sidebar or the main window. If you use Better Sidebar, open **Tasks**, select a child in the tree, and open its transcript. The read-only label appears above the message box. For a read-only historical chat, look below the final turn instead.

## What the label means

- **Latest request:** The label uses the child’s own most recent request header. It ignores history copied from a parent when a session is forked.
- **Initial configuration:** Before the child makes its first request, the label shows its creation settings, when available.
- **Default:** The provider supplied the recorded effort. The label keeps the original identifier, including provider-specific values.
- **Not recorded:** There is no value in the session record. The plugin does not guess from the parent or current account settings.

The label describes the recorded request configuration, not a measurement of computation or hidden reasoning. External tasks without a local conversation have no label.

## Install from a local checkout

1. Download or clone this repository. In the plugin directory, run `npm install --ignore-scripts` to install the runtime dependency.
2. In DeepSeek Harness, open **Plugins → Add plugin** and select the local plugin directory. Keep the directory in place while it is linked.
3. Refresh the Web UI and open a subagent transcript. If you installed an earlier local build, disable that build first.

To turn the label off, disable **Subagent model and reasoning effort** in **Plugins**. Removing the plugin does not remove conversations.

## Compatibility and privacy

Designed for DeepSeek Harness Web. The original local build was tested on `0.2.2-rc.5` with Better Sidebar `0.33.0`. Better Sidebar provides the Tasks tree but is not a runtime dependency. English and Simplified Chinese labels are included.

The host reads existing session metadata and passes only the model, effort, and source flags to the label. The plugin does not send data to an external service, make model calls, change model selection, or modify conversation history.

## Development

Run `npm test` after installing dependencies. The tests cover isolation between sessions, fork history, request defaults, and missing metadata.
