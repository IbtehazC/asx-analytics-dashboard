from typing import List

# Australian Stock Exchange constants
ASX_MARKET_OPEN_HOUR = 10  # 10:00 AM AEST/AEDT
ASX_MARKET_CLOSE_HOUR = 16  # 4:00 PM AEST/AEDT

# Top ASX stocks for monitoring
ASX_TOP_10: List[str] = [
    "CBA.AX",  # Commonwealth Bank
    "BHP.AX",  # BHP Group
    "CSL.AX",  # CSL Limited
    "WBC.AX",  # Westpac Banking Corp
    "ANZ.AX",  # ANZ Group Holdings
    "NAB.AX",  # National Australia Bank
    "WES.AX",  # Wesfarmers
    "MQG.AX",  # Macquarie Group
    "TCL.AX",  # Transurban Group
    "RIO.AX",  # Rio Tinto
]

# ASX sector mappings
ASX_SECTORS = {
    "banks": ["CBA.AX", "WBC.AX", "ANZ.AX", "NAB.AX"],
    "mining": ["BHP.AX", "RIO.AX"],
    "healthcare": ["CSL.AX"],
    "retail": ["WES.AX"],
}