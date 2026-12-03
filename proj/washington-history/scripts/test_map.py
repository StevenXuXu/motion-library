import json
import math
import pathlib
import unittest
from polygon_rings import contains, group_rings, signed_area


class PolygonTests(unittest.TestCase):
    def test_courtyard_is_attached_to_its_own_exterior(self):
        left = dict(kind='building',points=[[0,0],[0,4],[4,4],[4,0],[0,0]])
        right = dict(kind='building',points=[[10,0],[10,4],[14,4],[14,0],[10,0]])
        hole = dict(kind='building',points=[[11,1],[13,1],[13,3],[11,3],[11,1]])
        result = group_rings([left,right,hole])
        self.assertEqual(len(result),2)
        self.assertNotIn('holes',left)
        self.assertEqual(right['holes'],[hole['points']])

    def test_isolated_reversed_ring_is_preserved(self):
        feature = dict(kind='roadArea',points=[[0,0],[2,0],[2,2],[0,2],[0,0]])
        result = group_rings([feature])
        self.assertEqual(len(result),1)
        self.assertLess(signed_area(result[0]['points']),0)

    def test_snapshot_has_valid_exteriors_and_contained_holes(self):
        path = pathlib.Path(__file__).resolve().parents[1]/'src/data/map.json'
        snapshot = json.loads(path.read_text())
        self.assertGreater(len(snapshot['features']),1000)
        self.assertEqual({f['kind'] for f in snapshot['features']},{'roadArea','building','water','park'})
        holes = 0
        for feature in snapshot['features']:
            ring = feature['points']
            self.assertEqual(ring[0],ring[-1])
            self.assertLess(signed_area(ring),0)
            self.assertTrue(all(math.isfinite(n) for p in ring for n in p))
            for hole in feature.get('holes',[]):
                self.assertEqual(hole[0],hole[-1])
                self.assertTrue(contains(ring,hole[0]))
                holes += 1
        self.assertGreater(holes,100)


if __name__ == '__main__':
    unittest.main()
