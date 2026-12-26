import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  isStalePortableShortcut,
  resolveWindowsTaskbarIdentity,
} from '../window/windows-taskbar-identity.js';

const baseOptions = {
  platform: 'win32' as const,
  isPackaged: true,
  appId: 'ai.kodax.coder',
  appName: 'KodaX Coder',
  windowIconPath: 'C:\\Temp\\portable\\resources\\icon.ico',
  execPath: 'C:\\Temp\\portable\\KodaX Coder.exe',
  portableExecutableFile: 'D:\\Tools\\KodaX-Coder-Portable-0.1.32.exe',
};

test('packaged portable windows relaunch through the persistent outer executable', () => {
  assert.deepEqual(resolveWindowsTaskbarIdentity(baseOptions), {
    relaunchExecutable: 'D:\\Tools\\KodaX-Coder-Portable-0.1.32.exe',
    appDetails: {
      appId: 'ai.kodax.coder',
      appIconPath: 'D:\\Tools\\KodaX-Coder-Portable-0.1.32.exe',
      appIconIndex: 0,
      relaunchCommand: '"D:\\Tools\\KodaX-Coder-Portable-0.1.32.exe"',
      relaunchDisplayName: 'KodaX Coder',
    },
  });
});

test('installed windows use the packaged application executable', () => {
  assert.deepEqual(
    resolveWindowsTaskbarIdentity({
      ...baseOptions,
      execPath: 'C:\\Program Files\\KodaX Coder\\KodaX Coder.exe',
      portableExecutableFile: undefined,
    }),
    {
      relaunchExecutable: 'C:\\Program Files\\KodaX Coder\\KodaX Coder.exe',
      appDetails: {
        appId: 'ai.kodax.coder',
        appIconPath: 'C:\\Program Files\\KodaX Coder\\KodaX Coder.exe',
        appIconIndex: 0,
        relaunchCommand: '"C:\\Program Files\\KodaX Coder\\KodaX Coder.exe"',
        relaunchDisplayName: 'KodaX Coder',
      },
    },
  );
});

test('development windows set an explicit taskbar icon without a broken relaunch command', () => {
  assert.deepEqual(
    resolveWindowsTaskbarIdentity({
      ...baseOptions,
      isPackaged: false,
      execPath: 'C:\\repo\\node_modules\\electron\\dist\\electron.exe',
      portableExecutableFile: undefined,
    }),
    {
      appDetails: {
        appId: 'ai.kodax.coder',
        appIconPath: 'C:\\Temp\\portable\\resources\\icon.ico',
        appIconIndex: 0,
      },
    },
  );
});

test('non-Windows platforms do not receive Windows taskbar details', () => {
  assert.equal(
    resolveWindowsTaskbarIdentity({
      ...baseOptions,
      platform: 'darwin',
    }),
    undefined,
  );
});

test('only missing KodaX executables inside TEMP count as stale portable shortcuts', () => {
  assert.equal(
    isStalePortableShortcut({
      shortcutTarget: 'C:\\Users\\me\\AppData\\Local\\Temp\\old\\KodaX Coder.exe',
      shortcutTargetExists: false,
      expectedExecutableName: 'KodaX Coder.exe',
      tempDir: 'C:\\Users\\me\\AppData\\Local\\Temp',
    }),
    true,
  );
  assert.equal(
    isStalePortableShortcut({
      shortcutTarget: 'C:\\Users\\me\\AppData\\Local\\Temp\\old\\KodaX Coder.exe',
      shortcutTargetExists: true,
      expectedExecutableName: 'KodaX Coder.exe',
      tempDir: 'C:\\Users\\me\\AppData\\Local\\Temp',
    }),
    false,
  );
  assert.equal(
    isStalePortableShortcut({
      shortcutTarget: 'D:\\Tools\\KodaX Coder.exe',
      shortcutTargetExists: false,
      expectedExecutableName: 'KodaX Coder.exe',
      tempDir: 'C:\\Users\\me\\AppData\\Local\\Temp',
    }),
    false,
  );
});
