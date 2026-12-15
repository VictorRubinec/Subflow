import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  ignoreExportsUsedInFile: true,
  ignoreIssues: {
    'src/components/ui/**': ['exports'],
  },
}

export default config
