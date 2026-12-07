import unittest
from scrape import fare
class Prices(unittest.TestCase):
 def test_fares(self):
  self.assertEqual(fare('<p>Madrid Valencia from €9</p>'),9)
  self.assertEqual(fare('Madrid Valencia desde 19,50 €'),19.5)
  for s in ['<script>from €8</script>', 'Room €49', 'Unavailable','from 20 minutes']: self.assertIsNone(fare(s))
