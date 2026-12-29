import json
import re
import sys
from pathlib import Path

import pytest

APP = Path(__file__).parent.parent / "floorplan3d" / "rootfs" / "app"
sys.path.insert(0, str(APP))
import importer  # noqa: E402
import server  # noqa: E402


def example(name):
    return json.loads((APP / "examples" / f"{name}.json").read_text(encoding="utf-8"))


def square_flat(**floor):
    return {"schemaVersion": 1, "building": {"floors": [{"name": "EG", "kind": "floor", **floor}]}}


@pytest.fixture
async def client(aiohttp_client, tmp_path):
    return await aiohttp_client(server.make_app(tmp_path))


# ---------- interpreter
@pytest.mark.parametrize("name", ["flat", "house", "showcase"])
def test_examples_import_cleanly(name):
    layout, plot, rep, summary = importer.build_layout(example(name))
    assert layout is not None and not rep.errors and not rep.warnings, (rep.errors, rep.warnings)
    assert summary["rooms"] >= 4 and summary["walls"] >= 10 and summary["openings"] >= 10


def test_device_types_parsed_from_models_js():
    models = (APP / "static" / "models.js").read_text(encoding="utf-8")
    declared = set(re.findall(r"^  (\w+):\s*\{ label:", models, re.M))
    scandi = set(re.findall(r"^  (\w+): \{ cat:", (APP / "static" / "scandi.js").read_text(encoding="utf-8"), re.M))     # the furniture in Scandinavian style
    leisure = set(re.findall(r"^  (\w+): \{ cat:", (APP / "static" / "leisure.js").read_text(encoding="utf-8"), re.M))   # sauna, fitness, bar, cinema, PC, LED mirrors
    garage = set(re.findall(r"^  (\w+): \{ cat:", (APP / "static" / "garage.js").read_text(encoding="utf-8"), re.M))     # vehicles, workshop, carport
    assert len(scandi) >= 50 and len(leisure) >= 50 and len(garage) >= 50 and importer.DEVICE_TYPES
    assert set(importer.DEVICE_TYPES) | {"door", "window"} == declared | scandi | leisure | garage
    assert importer.DEVICE_TYPES["pendant_paper"] == 1.9 and importer.DEVICE_TYPES["lamp_table"] == 0.75 and importer.DEVICE_TYPES["shelf_cube2x2"] == 0
    assert importer.DEVICE_TYPES["projector"] == 2.0 and importer.DEVICE_TYPES["mirror_led_zones"] == 1.1 and importer.DEVICE_TYPES["sauna_cabin"] == 0
    assert importer.DEVICE_TYPES["motorhome"] == 0 and importer.DEVICE_TYPES["work_lamp"] == 2.1 and importer.DEVICE_TYPES["ceiling_rack"] == 1.9


def test_shared_walls_are_one_wall_and_outer_walls_are_thick():
    two = [{"name": "A", "points": [[0, 0], [4, 0], [4, 3], [0, 3]]}, {"name": "B", "points": [[4, 0], [8, 0], [8, 3], [4, 3]]}]
    layout, _, rep, _ = importer.build_layout(square_flat(rooms=two, footprint=[[0, 0], [8, 0], [8, 3], [0, 3]]))
    walls = layout["floors"][0]["walls"]
    middle = [w for w in walls if w["a"][0] == 4 and w["b"][0] == 4]
    assert len(middle) == 1 and middle[0]["thickness"] == 0.12           # shared edge: one inner wall
    outer = [w for w in walls if w is not middle[0]]
    assert len(outer) == 6 and all(w["thickness"] == 0.3 for w in outer)   # the long outer walls are split where the inner wall meets them


def test_walls_without_footprint_use_edge_sharing():
    two = [{"points": [[0, 0], [4, 0], [4, 3], [0, 3]]}, {"points": [[4, 0], [8, 0], [8, 3], [4, 3]]}]
    layout, _, _, _ = importer.build_layout(square_flat(rooms=two))
    thick = sorted(w["thickness"] for w in layout["floors"][0]["walls"])
    assert thick.count(0.12) == 1 and thick.count(0.3) == 6


def test_opening_snaps_to_nearest_wall_and_stays_inside():
    room = [{"points": [[0, 0], [4, 0], [4, 3], [0, 3]]}]
    f = square_flat(rooms=room, openings=[{"preset": "door", "at": [0.1, 0.02]}, {"preset": "window", "at": [2, 3.05]}])
    layout, _, rep, summary = importer.build_layout(f)
    assert not rep.errors and summary["openings"] == 2
    door = next(o for w in layout["floors"][0]["walls"] for o in w["openings"] if o["type"] == "door")
    assert door["pos"] >= 0.5                                              # moved away from the corner
    assert door["width"] == 0.9


def test_opening_far_from_walls_is_skipped_with_warning():
    f = square_flat(rooms=[{"points": [[0, 0], [4, 0], [4, 3], [0, 3]]}], openings=[{"preset": "door", "at": [2, 1.5]}])
    layout, _, rep, summary = importer.build_layout(f)
    assert summary["openings"] == 0 and rep.warnings and "no wall near" in rep.warnings[0]["message"]


def test_overlapping_openings_are_skipped():
    f = square_flat(rooms=[{"points": [[0, 0], [6, 0], [6, 3], [0, 3]]}],
                    openings=[{"preset": "window2", "at": [3, 0]}, {"preset": "window2", "at": [3.5, 0]}])
    _, _, rep, summary = importer.build_layout(f)
    assert summary["openings"] == 1 and any("overlaps" in w["message"] for w in rep.warnings)


def test_openings_one_above_the_other_are_kept():
    # #694 (ChrisSN86): a terrace door 1.60 x 2.20 m and a window of the same width above it from 2.95 m, each with its own roller shutter
    f = {"schemaVersion": 1, "building": {"wallHeight": 3.8, "floors": [{"name": "EG", "kind": "floor",
         "rooms": [{"points": [[0, 0], [6, 0], [6, 4], [0, 4]]}],
         "openings": [{"preset": "windowTall", "at": [3, 0], "width": 1.6, "height": 2.2, "shutterEntity": "cover.jalousie_terrasse_links"},
                      {"preset": "window", "at": [3, 0], "width": 1.6, "height": 0.65, "sill": 2.95, "shutterEntity": "cover.lichterbereich_terrasse_links"},
                      {"preset": "window", "at": [3.2, 0], "width": 1.6, "sill": 2, "height": 0.8}]}]}}
    layout, _, rep, summary = importer.build_layout(f)
    assert not rep.errors and summary["openings"] == 2, rep.warnings
    ops = sorted((o for w in layout["floors"][0]["walls"] for o in w["openings"]), key=lambda o: o["sill"])
    assert [(o["pos"], o["sill"], o["height"], o["shutterEntity"]) for o in ops] == [
        (3, 0, 2.2, "cover.jalousie_terrasse_links"), (3, 2.95, 0.65, "cover.lichterbereich_terrasse_links")]
    assert len(rep.warnings) == 1 and "also in height" in rep.warnings[0]["message"], "the third runs into both: skipped"


def test_opening_above_its_wall_is_warned():
    f = square_flat(rooms=[{"points": [[0, 0], [6, 0], [6, 3], [0, 3]]}], openings=[{"preset": "window", "at": [3, 0], "sill": 2.5, "height": 0.6}])
    _, _, rep, summary = importer.build_layout(f)
    assert summary["openings"] == 1 and any("higher than its wall (2.6 m)" in w["message"] for w in rep.warnings)


def test_errors_carry_json_paths():
    bad = square_flat(rooms=[{"name": "bow tie", "points": [[0, 0], [4, 3], [4, 0], [0, 3]]}, {"points": [[0, 0], [1, 1]]}])
    layout, _, rep, _ = importer.build_layout(bad)
    paths = [e["path"] for e in rep.errors]
    assert layout is None
    assert "building.floors[0].rooms[0].points" in paths and "building.floors[0].rooms[1].points" in paths


def test_version_and_shape_checks():
    assert importer.build_layout({"schemaVersion": 2, "building": {}})[0] is None
    assert importer.build_layout([1])[0] is None
    assert importer.build_layout({"schemaVersion": 1})[0] is None
    assert importer.build_layout({"schemaVersion": 1, "building": {"floors": []}})[0] is None
    _, _, rep, _ = importer.build_layout({"building": {"floors": [{"rooms": [{"points": [[0, 0], [3, 0], [3, 3]]}]}]}})
    assert any(w["path"] == "schemaVersion" for w in rep.warnings)        # missing version is only a warning


def test_unknown_device_types_are_skipped_not_fatal():
    f = square_flat(rooms=[{"points": [[0, 0], [4, 0], [4, 3], [0, 3]]}], devices=[{"type": "sofa", "x": 1, "z": 1}, {"type": "hoverboard", "x": 1, "z": 1}])
    layout, _, rep, summary = importer.build_layout(f)
    assert summary["devices"] == 1 and layout["floors"][0]["devices"][0]["y"] == 0 and any("hoverboard" in w["message"] for w in rep.warnings)


def test_floor_order_roof_and_origin():
    data = example("house")
    layout, plot, rep, _ = importer.build_layout(data)
    kinds = [f["kind"] for f in layout["floors"]]
    assert kinds == ["basement", "floor", "floor", "roof"] and layout["floors"][-1]["roof"]["pitch"] == 38
    assert plot["boundary"][2] == [22, 30]
    xs = [p[0] for r in layout["floors"][1]["rooms"] for p in r["points"]]
    assert min(xs) == 5.5                                                  # origin [5.5, 8] applied to the building
    objs = [d for d in layout["floors"][1]["devices"] if d["type"] in ("lawn", "tree")]
    assert objs and min(d["x"] for d in objs) == 3                         # plot objects keep plot coordinates


def test_nanoleaf_panels_and_flags_survive():
    f = square_flat(rooms=[{"points": [[0, 0], [4, 0], [4, 3], [0, 3]]}],
                    devices=[{"type": "nanoleaf", "x": 1, "z": 1, "hideModel": True, "ledEntity": "light.x",
                              "panels": [{"s": "tri", "x": 0, "y": 0, "r": 0}, {"s": "bogus", "x": 0, "y": 0}]}])
    d = importer.build_layout(f)[0]["floors"][0]["devices"][0]
    assert d["hideModel"] is True and d["ledEntity"] == "light.x" and len(d["panels"]) == 1


def test_light_colour_of_a_lamp_on_a_relay_survives_import_and_export():
    f = square_flat(devices=[{"type": "pendant", "x": 1, "z": 1, "entity": "switch.relais", "lightColor": "#E8F0FF"},
                             {"type": "spot", "x": 2, "z": 1, "lightColor": "kaltweiss"}])
    layout = importer.build_layout(f)[0]
    a, b = layout["floors"][0]["devices"]
    assert a["lightColor"] == "#e8f0ff" and "lightColor" not in b                  # only a colour as #rrggbb
    again = importer.build_layout(importer.layout_to_property(layout, "x"))[0]["floors"][0]["devices"][0]
    assert again["lightColor"] == "#e8f0ff"


def test_furniture_in_scandinavian_style_and_its_finish_survive_import_and_export():
    f = square_flat(devices=[{"type": "shelf_cube2x4", "x": 1, "z": 1, "finish": "oak"}, {"type": "pendant_paper", "x": 2, "z": 1},
                             {"type": "chair_swing", "x": 3, "z": 1, "finish": "Eiche <b>"}])
    layout, _, rep, _ = importer.build_layout(f)
    a, b, c = layout["floors"][0]["devices"]
    assert not rep.warnings and a["finish"] == "oak" and b["y"] == 1.9 and "finish" not in c      # only a plain word: the add-on falls back to the default
    again = importer.build_layout(importer.layout_to_property(layout, "x"))[0]["floors"][0]["devices"]
    assert [d["type"] for d in again] == ["shelf_cube2x4", "pendant_paper", "chair_swing"] and again[0]["finish"] == "oak"


def test_leisure_pieces_and_the_entities_of_their_led_zones_survive_import_and_export():
    f = square_flat(devices=[{"type": "mirror_led_zones", "x": 1, "z": 1, "entity": "light.mirror", "leds": ["light.back", "", "light.below", "", ""]},
                             {"type": "bar_counter", "x": 2, "z": 1, "finish": "oak", "leds": ["", ""]},
                             {"type": "sauna_cabin", "x": 3, "z": 1, "finish": "thermo", "leds": "light.x"},
                             {"type": "mirror_hollywood", "x": 1, "z": 2, "leds": [5, "light.back"] + ["light.y"] * 20}])
    layout, _, rep, _ = importer.build_layout(f)
    a, b, c, d = layout["floors"][0]["devices"]
    assert not rep.warnings and a["leds"] == ["light.back", "", "light.below"] and a["y"] == 1.1      # empty zones at the end are left out
    assert "leds" not in b and b["finish"] == "oak" and "leds" not in c and c["finish"] == "thermo"    # all empty, or not a list: nothing stored
    assert d["leds"][:2] == ["", "light.back"] and len(d["leds"]) == importer.MAX_LED_ZONES              # not an entity: it follows the device
    again = importer.build_layout(importer.layout_to_property(layout, "x"))[0]["floors"][0]["devices"]
    assert again[0]["leds"] == ["light.back", "", "light.below"] and again[0]["entity"] == "light.mirror" and "leds" not in again[1]


def test_a_radar_sensors_targets_survive_import_and_export():
    xy = [{"x": "sensor.t1_x", "y": "sensor.t1_y"}]
    f = square_flat(devices=[{"type": "radar", "x": 1, "z": 0.2, "rot": 90, "range": 5, "radarSwap": True, "targets": xy + [{"x": 5}, "z"]},
                             {"type": "radar", "x": 2, "z": 0.2, "targets": [{"x": "a", "y": "b", "z": "c"}] * 5},
                             {"type": "sensor", "x": 3, "z": 1, "targets": xy}])
    layout, _, rep, _ = importer.build_layout(f)
    a, b, c = layout["floors"][0]["devices"]
    assert not rep.warnings and a["targets"] == xy and a["radarSwap"] is True                  # nothing usable at the end is left out
    assert b["targets"] == [{"x": "a", "y": "b"}] * importer.MAX_RADAR_TARGETS and "targets" not in c
    again = importer.build_layout(importer.layout_to_property(layout, "x"))[0]["floors"][0]["devices"][0]
    assert (again["targets"], again["radarSwap"], again["range"]) == (xy, True, 5)


def test_the_monitor_layout_of_the_pc_desk_survives_import_and_export():
    f = square_flat(devices=[{"type": "pc_setup", "x": 1, "z": 1, "variant": "curved2"}, {"type": "pc_setup", "x": 2, "z": 1, "variant": "Drei <b>"},
                             {"type": "pc_setup", "x": 3, "z": 1}])
    layout, _, rep, _ = importer.build_layout(f)
    a, b, c = layout["floors"][0]["devices"]
    assert not rep.warnings and a["variant"] == "curved2" and "variant" not in b and "variant" not in c   # only a plain word, else the default
    again = importer.build_layout(importer.layout_to_property(layout, "x"))[0]["floors"][0]["devices"]
    assert again[0]["variant"] == "curved2" and "variant" not in again[2]


def test_ledring_sections_survive_import_and_export():
    f = square_flat(rooms=[{"points": [[0, 0], [4, 0], [4, 3], [0, 3]]}],
                    devices=[{"type": "ledring", "x": 2, "z": 1.5, "entity": "light.main", "closed": True, "inset": 0.15,
                              "pts": [[-1.8, -1.3], [1.8, -1.3], [1.8, 1.3], [-1.8, 1.3]],
                              "segs": [{"entity": "light.a"}, {"entity": 5}, {}, {}, {"entity": "light.extra"}]}])
    layout = importer.build_layout(f)[0]
    d = layout["floors"][0]["devices"][0]
    assert d["y"] == 2.5 and d["closed"] is True and len(d["pts"]) == 4
    assert d["segs"] == [{"entity": "light.a"}, {}, {}, {}]                 # one entry per section, bad ones emptied
    again = importer.build_layout(importer.layout_to_property(layout, "x"))[0]["floors"][0]["devices"][0]
    assert {k: again[k] for k in ("pts", "closed", "segs", "inset", "entity")} == {k: d[k] for k in ("pts", "closed", "segs", "inset", "entity")}


def test_ledring_sections_with_ranges_survive_and_bad_ones_are_skipped():
    f = square_flat(devices=[{"type": "ledring", "x": 0, "z": 0, "pts": [[-2, -1], [2, -1], [2, 1], [-2, 1]],
                              "segs": [{"from": 0, "to": 1.5, "entity": "light.a"}, {"from": 1.6, "to": 4}, {"from": 5, "to": 4}, {"entity": "light.x"}]}])
    layout, _, rep, _ = importer.build_layout(f)
    d = layout["floors"][0]["devices"][0]
    assert d["segs"] == [{"entity": "light.a", "from": 0.0, "to": 1.5}, {"from": 1.6, "to": 4.0}]
    assert any(w["path"].endswith(".segs") for w in rep.warnings)
    again = importer.build_layout(importer.layout_to_property(layout, "x"))[0]["floors"][0]["devices"][0]
    assert again["segs"] == d["segs"]


def test_ledring_without_points_gets_a_square_and_a_warning():
    layout, _, rep, _ = importer.build_layout(square_flat(devices=[{"type": "ledring", "x": 0, "z": 0, "closed": False}]))
    d = layout["floors"][0]["devices"][0]
    assert len(d["pts"]) == 4 and len(d["segs"]) == 3 and any(w["path"].endswith(".pts") for w in rep.warnings)


# ---------- GeoJSON
def test_geojson_plot_and_building():
    plot = [[8.60, 49.40], [8.6005, 49.40], [8.6005, 49.4004], [8.60, 49.4004], [8.60, 49.40]]
    house = [[8.60015, 49.40015], [8.60035, 49.40015], [8.60035, 49.40025], [8.60015, 49.40025], [8.60015, 49.40015]]
    gj = {"type": "FeatureCollection", "features": [
        {"type": "Feature", "properties": {}, "geometry": {"type": "Polygon", "coordinates": [plot]}},
        {"type": "Feature", "properties": {"building": "house"}, "geometry": {"type": "Polygon", "coordinates": [house]}}]}
    prop = importer.geojson_to_property(gj)
    assert prop["plot"]["boundary"] and prop["building"]["footprint"]
    w = max(p[0] for p in prop["plot"]["boundary"])
    assert 30 < w < 50                                                     # 0.0005 deg of longitude at 49 N is about 36 m
    layout, _, rep, summary = importer.build_layout(prop)
    assert layout is not None and not rep.errors and summary["walls"] == 4


def test_geojson_without_polygons_is_rejected():
    with pytest.raises(ValueError):
        importer.geojson_to_property({"type": "Feature", "properties": {}, "geometry": {"type": "Point", "coordinates": [1, 2]}})


# ---------- export round trip
def test_window_roller_shutter_is_imported_and_exported():
    room = [{"points": [[0, 0], [6, 0], [6, 3], [0, 3]]}]
    f = square_flat(rooms=room, openings=[
        {"preset": "window", "at": [1.5, 0], "shutter": True, "shutterEntity": "cover.rollladen_kueche"},
        {"preset": "window", "at": [4.5, 0], "shutterEntity": "cover.nur_entitaet"},
        {"preset": "doorGarage", "at": [3, 3], "shutter": True}])
    layout, _, rep, summary = importer.build_layout(f)
    assert not rep.errors and summary["openings"] == 3
    ops = [o for w in layout["floors"][0]["walls"] for o in w["openings"]]
    wins = sorted((o for o in ops if o["type"] == "window"), key=lambda o: o["shutterEntity"])
    assert [(o["shutter"], o["shutterEntity"]) for o in wins] == [(True, "cover.nur_entitaet"), (True, "cover.rollladen_kueche")]
    door = next(o for o in ops if o["type"] == "door")
    assert "shutter" not in door and any("only windows" in w["message"] for w in rep.warnings), "a garage door rolls up itself: no cover"
    again, _, rep2, _ = importer.build_layout(importer.layout_to_property(layout, "x"))
    ops2 = [o for w in again["floors"][0]["walls"] for o in w["openings"] if o["type"] == "window"]
    assert sorted(o["shutterEntity"] for o in ops2) == ["cover.nur_entitaet", "cover.rollladen_kueche"] and not rep2.errors


def test_sliding_door_with_two_roller_shutters_is_imported_and_exported():
    # #779 (FrankBecker): a wide sliding door with a roller shutter on each half, each with its own motor
    room = [{"points": [[0, 0], [6, 0], [6, 3], [0, 3]]}]
    f = square_flat(rooms=room, openings=[
        {"preset": "doorSlide", "at": [3, 0], "width": 2.8, "shutterEntities": ["cover.terrasse_links", "cover.terrasse_rechts"]},
        {"preset": "door", "at": [3, 3], "shutterEntity": "cover.haustuer"},
        {"preset": "window", "at": [1, 0], "width": 0.8, "shutterEntity": "cover.a", "shutterParts": 3},
        {"preset": "window", "at": [5, 0], "width": 0.8, "shutterEntity": "cover.b", "shutterParts": 7, "shutterStyle": "left"}])
    layout, _, rep, _ = importer.build_layout(f)
    assert not rep.errors
    ops = {o.get("shutterEntity"): o for w in layout["floors"][0]["walls"] for o in w["openings"]}
    slide = ops["cover.terrasse_links"]
    assert (slide["type"], slide["style"], slide["shutter"], slide["shutterParts"], slide["shutterMore"]) == ("door", "sliding", True, 2, ["cover.terrasse_rechts"])
    assert ops["cover.haustuer"]["shutter"] is True and "shutterParts" not in ops["cover.haustuer"], "a plain door can have one too"
    assert ops["cover.a"]["shutterParts"] == 3 and "shutterMore" not in ops["cover.a"], "three parts, the other two without an entity yet"
    assert "shutterParts" not in ops["cover.b"] and ops["cover.b"]["shutterStyle"] == "left", "a cloth curtain has one part"
    assert any(w["path"].endswith(".shutterParts") for w in rep.warnings)
    again, _, rep2, _ = importer.build_layout(importer.layout_to_property(layout, "x"))
    ops2 = {o.get("shutterEntity"): o for w in again["floors"][0]["walls"] for o in w["openings"]}
    assert ops2["cover.terrasse_links"]["shutterMore"] == ["cover.terrasse_rechts"] and ops2["cover.terrasse_links"]["shutterParts"] == 2 and not rep2.errors


def test_not_watched_floor_device_and_window_are_imported_and_exported():
    # #780 (FrankBecker): a two-family house, the flat upstairs belongs to someone else: drawn, never offline
    room = [{"points": [[0, 0], [6, 0], [6, 3], [0, 3]]}]
    f = {"schemaVersion": 1, "building": {"floors": [
        {"name": "EG", "kind": "floor", "rooms": room, "devices": [{"type": "light", "x": 1, "z": 1, "noWatch": True}, {"type": "light", "x": 2, "z": 1}],
         "openings": [{"preset": "window", "at": [3, 0], "entity": "binary_sensor.x", "noWatch": True}]},
        {"name": "OG", "kind": "floor", "noWatch": True, "rooms": room, "devices": [{"type": "light", "x": 1, "z": 1}]}]}}
    layout, _, rep, _ = importer.build_layout(f)
    assert not rep.errors
    eg, og = layout["floors"]
    assert og.get("noWatch") is True and "noWatch" not in eg
    assert [d.get("noWatch") for d in eg["devices"]] == [True, None]
    assert next(o for w in eg["walls"] for o in w["openings"]).get("noWatch") is True
    again, _, rep2, _ = importer.build_layout(importer.layout_to_property(layout, "x"))
    eg2, og2 = again["floors"]
    assert og2.get("noWatch") is True and [d.get("noWatch") for d in eg2["devices"]] == [True, None] and not rep2.errors
    assert next(o for w in eg2["walls"] for o in w["openings"]).get("noWatch") is True


def test_light_well_of_a_basement_window_is_imported_and_exported():
    # #786: a basement window's light well: off, or its own width and depth; a door has none
    room = [{"points": [[0, 0], [6, 0], [6, 3], [0, 3]]}]
    f = {"schemaVersion": 1, "building": {"floors": [
        {"name": "KG", "kind": "basement", "rooms": room, "openings": [
            {"preset": "window", "at": [1.5, 0], "wellW": 1.6, "wellD": 0.8},
            {"preset": "window", "at": [4.5, 0], "noWell": True, "wellD": 9},
            {"preset": "door", "at": [3, 3], "noWell": True}]},
        {"name": "EG", "kind": "floor", "rooms": room}]}}
    layout, _, rep, _ = importer.build_layout(f)
    ops = [o for w in layout["floors"][0]["walls"] for o in w["openings"]]
    a, b = sorted((o for o in ops if o["type"] == "window"), key=lambda o: o.get("noWell", False))
    assert (a.get("wellW"), a.get("wellD"), a.get("noWell")) == (1.6, 0.8, None)
    assert b.get("noWell") is True and "wellD" not in b
    assert "noWell" not in next(o for o in ops if o["type"] == "door")
    assert any(w["path"].endswith("wellD") for w in rep.warnings) and any(w["path"].endswith("noWell") for w in rep.warnings)
    again, _, rep2, _ = importer.build_layout(importer.layout_to_property(layout, "x"))
    ops2 = [o for w in again["floors"][0]["walls"] for o in w["openings"] if o["type"] == "window"]
    assert sorted((o.get("wellW"), o.get("wellD"), o.get("noWell")) for o in ops2 if o.get("wellW")) == [(1.6, 0.8, None)]
    assert any(o.get("noWell") is True for o in ops2) and not rep2.errors


def test_window_curtains_panes_and_per_pane_hinges_are_imported_and_exported():
    room = [{"points": [[0, 0], [10, 0], [10, 3], [0, 3]]}]
    f = square_flat(rooms=room, openings=[
        {"preset": "window", "at": [1.5, 0], "shutterEntity": "cover.c", "shutterStyle": "split", "curtainSide": "out", "panes": 4, "hinge": "top", "openOutward": True,
         "paneHinges": ["left", "fixed", "right", "bottom"], "paneEntities": ["binary_sensor.p1", "binary_sensor.p2", "binary_sensor.p3", "binary_sensor.p4"]},
        {"preset": "window2", "at": [3.5, 0], "shutterEntity": "cover.q", "curtainOutside": True, "panes": 4.0, "paneEntities": ["binary_sensor.q1", "binary_sensor.q2", "binary_sensor.q3", "binary_sensor.q4"]},
        {"preset": "window2", "at": [5.8, 0], "hinge": "sideways", "shutterStyle": "left", "paneHinges": ["left", "sideways"]},
        {"preset": "windowFixed", "at": [8.0, 0], "panes": 4, "paneEntities": ["binary_sensor.f1"]},
    ])
    layout, _, rep, _ = importer.build_layout(f)
    assert not rep.errors
    wins = sorted((o for w in layout["floors"][0]["walls"] for o in w["openings"] if o["type"] == "window"), key=lambda o: o["pos"])
    a, b, c, d = wins
    assert a["shutterStyle"] == "split" and a["panes"] == 4 and a["hinge"] == "top" and a["curtainSide"] == "out" and a["openOutward"] is True
    assert a["paneHinges"] == ["left", "fixed", "right", "bottom"]
    assert a["paneEntities"] == ["binary_sensor.p1", "", "binary_sensor.p3", "binary_sensor.p4"], "a fixed pane loses its contact"
    assert b["panes"] == 4 and b.get("curtainSide") == "out", "the old curtainOutside flag maps to curtainSide"
    assert "panes" not in c and "hinge" not in c and "shutterStyle" not in c and "curtainSide" not in c and c["paneHinges"] == ["left", "bottom"]
    assert any(w["path"].endswith(".hinge") for w in rep.warnings) and any(w["path"].endswith(".shutterStyle") for w in rep.warnings)
    assert any(w["path"].endswith(".paneHinges[1]") for w in rep.warnings)
    assert "panes" not in d and "paneEntities" not in d, "fixed glazing has one pane and no pane contacts"
    assert any("fixed glazing" in w["message"] for w in rep.warnings)
    again = importer.build_layout(importer.layout_to_property(layout, "x"))[0]
    ops = sorted((o for w in again["floors"][0]["walls"] for o in w["openings"] if o["type"] == "window"), key=lambda o: o["pos"])
    assert ops[0]["paneHinges"] == ["left", "fixed", "right", "bottom"] and ops[0]["shutterStyle"] == "split" and ops[0]["hinge"] == "top"
    assert ops[0]["curtainSide"] == "out" and ops[0]["openOutward"] is True and "openOutward" not in ops[1] and "curtainSide" not in ops[2]


def test_room_temperature_source_survives_export():
    """where a room's temperature / humidity come from (#705): "climate" or an entity id is kept and comes back after an export; anything
    else is warned about and left out"""
    rooms = [{"name": "Wohnzimmer", "points": [[0, 0], [4, 0], [4, 3], [0, 3]], "tempFrom": "climate", "humidFrom": "sensor.netatmo_feuchte"},
             {"name": "Bad", "points": [[4, 0], [7, 0], [7, 3], [4, 3]], "tempFrom": "Mein Sensor", "humidFrom": 5}]
    layout, _, rep, _ = importer.build_layout(square_flat(rooms=rooms))
    wz, bad = layout["floors"][0]["rooms"]
    assert wz["tempFrom"] == "climate" and wz["humidFrom"] == "sensor.netatmo_feuchte"
    assert "tempFrom" not in bad and "humidFrom" not in bad
    assert {w["path"].rsplit(".", 1)[1] for w in rep.warnings if ".rooms[1]." in w["path"]} >= {"tempFrom", "humidFrom"}
    again = importer.build_layout(importer.layout_to_property(layout, "x"))[0]["floors"][0]["rooms"]
    assert again[0]["tempFrom"] == "climate" and again[0]["humidFrom"] == "sensor.netatmo_feuchte" and "tempFrom" not in again[1]


def test_window_without_rain_warning_survives_export():
    """a window that may stay open in the rain (#419): rainWarn false is kept, on a door it is dropped, true is the default"""
    room = [{"points": [[0, 0], [6, 0], [6, 3], [0, 3]]}]
    f = square_flat(rooms=room, openings=[
        {"preset": "window", "at": [1.5, 0], "entity": "binary_sensor.fenster_bad", "rainWarn": False},
        {"preset": "window", "at": [4.5, 0], "entity": "binary_sensor.fenster_kueche", "rainWarn": True},
        {"preset": "door", "at": [3, 3], "rainWarn": False}])
    layout, _, rep, _ = importer.build_layout(f)
    assert not rep.errors
    ops = {o.get("entity", o["type"]): o for w in layout["floors"][0]["walls"] for o in w["openings"]}
    assert ops["binary_sensor.fenster_bad"]["rainWarn"] is False
    assert "rainWarn" not in ops["binary_sensor.fenster_kueche"] and "rainWarn" not in ops["door"]
    again, _, rep2, _ = importer.build_layout(importer.layout_to_property(layout, "x"))
    ops2 = {o.get("entity"): o for w in again["floors"][0]["walls"] for o in w["openings"] if o["type"] == "window"}
    assert ops2["binary_sensor.fenster_bad"]["rainWarn"] is False and "rainWarn" not in ops2["binary_sensor.fenster_kueche"] and not rep2.errors


def test_tilt_contact_is_imported_and_exported():
    """#624: a window's contact "gekippt" (tiltEntity) survives import and export; a door and fixed glazing have none"""
    room = [{"points": [[0, 0], [8, 0], [8, 3], [0, 3]]}]
    f = square_flat(rooms=room, openings=[
        {"preset": "window", "at": [1.5, 0], "entity": "binary_sensor.offen", "tiltEntity": "binary_sensor.kipp"},
        {"preset": "windowFixed", "at": [4.5, 0], "tiltEntity": "binary_sensor.fest"},
        {"preset": "door", "at": [3, 3], "tiltEntity": "binary_sensor.tuer"}])
    layout, _, rep, _ = importer.build_layout(f)
    assert not rep.errors
    ops = [o for w in layout["floors"][0]["walls"] for o in w["openings"]]
    assert [o.get("tiltEntity") for o in ops if o.get("entity") == "binary_sensor.offen"] == ["binary_sensor.kipp"]
    assert not any(o.get("tiltEntity") for o in ops if o["type"] == "door" or o.get("style") == "fixed")
    assert any(w["path"].endswith(".tiltEntity") for w in rep.warnings), "a door: warned"
    again, _, rep2, _ = importer.build_layout(importer.layout_to_property(layout, "x"))
    ops2 = [o for w in again["floors"][0]["walls"] for o in w["openings"]]
    assert [o.get("tiltEntity") for o in ops2 if o.get("entity") == "binary_sensor.offen"] == ["binary_sensor.kipp"] and not rep2.errors
    schema = json.loads((APP / "property.schema.json").read_text(encoding="utf-8"))
    assert any("tiltEntity" in d.get("properties", {}) for d in schema["$defs"].values())


def test_tilt_angle_is_imported_and_exported():
    """#624 (biggilottecassi: "die Kippstellung … grafisch noch ein bisschen mehr"): a window's tilt angle (tiltDeg, 5 to 45 degrees)
    survives import and export; 14 (the default) is not stored, a wrong number and a door are warned about, fixed glazing has none"""
    room = [{"points": [[0, 0], [8, 0], [8, 3], [0, 3]]}]
    f = square_flat(rooms=room, openings=[
        {"preset": "window", "at": [1.5, 0], "entity": "binary_sensor.a", "tiltDeg": 30},
        {"preset": "window", "at": [3.0, 0], "entity": "binary_sensor.b", "tiltDeg": 14},
        {"preset": "window", "at": [6.5, 0], "entity": "binary_sensor.c", "tiltDeg": 90},
        {"preset": "windowFixed", "at": [4.5, 0], "entity": "binary_sensor.d", "tiltDeg": 20},
        {"preset": "door", "at": [3, 3], "entity": "binary_sensor.e", "tiltDeg": 20}])
    layout, _, rep, _ = importer.build_layout(f)
    assert not rep.errors
    ops = {o.get("entity"): o for w in layout["floors"][0]["walls"] for o in w["openings"]}
    assert ops["binary_sensor.a"]["tiltDeg"] == 30
    assert not any("tiltDeg" in ops[e] for e in ("binary_sensor.b", "binary_sensor.c", "binary_sensor.d", "binary_sensor.e"))
    warned = [w["path"] for w in rep.warnings if w["path"].endswith(".tiltDeg")]
    assert len(warned) == 2, warned                                   # 90 degrees and the door
    again, _, rep2, _ = importer.build_layout(importer.layout_to_property(layout, "x"))
    ops2 = {o.get("entity"): o for w in again["floors"][0]["walls"] for o in w["openings"]}
    assert ops2["binary_sensor.a"]["tiltDeg"] == 30 and not rep2.errors
    schema = json.loads((APP / "property.schema.json").read_text(encoding="utf-8"))
    assert any(d.get("properties", {}).get("tiltDeg", {}).get("maximum") == 45 for d in schema["$defs"].values())


def test_fixed_glass_below_and_above_is_imported_and_exported():
    """#679 (markweiffenbach: tall windows whose lower part is fixed glazing, only the upper part opens or tilts): fixedBelow / fixedAbove
    survive import and export, are cut to what fits (the panes keep 0.3 m), warned about on a door, fixed glazing or a wrong number;
    the preset windowFloor has 1.1 m fixed below"""
    room = [{"points": [[0, 0], [10, 0], [10, 3], [0, 3]]}]
    f = square_flat(rooms=room, openings=[
        {"preset": "windowFloor", "at": [1.0, 0], "entity": "binary_sensor.a"},
        {"type": "window", "at": [2.5, 0], "height": 2.2, "sill": 0, "entity": "binary_sensor.b", "fixedBelow": 0.9, "fixedAbove": 0.4},
        {"type": "window", "at": [4.0, 0], "height": 2.2, "sill": 0, "entity": "binary_sensor.c", "fixedBelow": 2.1},
        {"type": "window", "at": [5.5, 0], "entity": "binary_sensor.d", "fixedBelow": 1.0, "fixedAbove": 0.3},
        {"preset": "windowFloor", "at": [7.0, 0], "entity": "binary_sensor.e", "fixedBelow": 0},
        {"preset": "windowFloor", "at": [8.5, 0], "entity": "binary_sensor.f", "style": "fixed"},
        {"preset": "window", "at": [3, 3], "entity": "binary_sensor.g", "fixedBelow": "hoch"},
        {"preset": "door", "at": [6, 3], "entity": "binary_sensor.h", "fixedAbove": 0.4}])
    layout, _, rep, _ = importer.build_layout(f)
    assert not rep.errors, rep.errors
    ops = {o.get("entity"): o for w in layout["floors"][0]["walls"] for o in w["openings"]}
    assert ops["binary_sensor.a"]["fixedBelow"] == 1.1 and ops["binary_sensor.a"]["height"] == 2.2 and "fixedAbove" not in ops["binary_sensor.a"]
    assert (ops["binary_sensor.b"]["fixedBelow"], ops["binary_sensor.b"]["fixedAbove"]) == (0.9, 0.4)
    assert ops["binary_sensor.c"]["fixedBelow"] == 1.9, "cut: the panes keep 0.3 m"
    assert ops["binary_sensor.d"]["fixedBelow"] == 0.9 and "fixedAbove" not in ops["binary_sensor.d"], "a 1.2 m window: below cut, no room above"
    assert not any(k in ops[e] for e in ("binary_sensor.e", "binary_sensor.f", "binary_sensor.g", "binary_sensor.h") for k in ("fixedBelow", "fixedAbove"))
    warned = sorted(w["path"].rsplit(".", 1)[1] for w in rep.warnings if w["path"].endswith((".fixedBelow", ".fixedAbove")))
    assert warned == ["fixedAbove", "fixedAbove", "fixedBelow", "fixedBelow", "fixedBelow"], rep.warnings   # c, d (2), g, h; f: the style
    again, _, rep2, _ = importer.build_layout(importer.layout_to_property(layout, "x"))
    ops2 = {o.get("entity"): o for w in again["floors"][0]["walls"] for o in w["openings"]}
    assert (ops2["binary_sensor.b"]["fixedBelow"], ops2["binary_sensor.b"]["fixedAbove"]) == (0.9, 0.4) and ops2["binary_sensor.a"]["fixedBelow"] == 1.1
    assert not rep2.errors and not rep2.warnings, rep2.warnings
    schema = json.loads((APP / "property.schema.json").read_text(encoding="utf-8"))
    props = next(d["properties"] for d in schema["$defs"].values() if "paneEntities" in d.get("properties", {}))
    assert {"fixedBelow", "fixedAbove"} <= set(props) and "windowFloor" in props["preset"]["enum"]


def test_schema_describes_covers_and_per_pane_hinges():
    schema = json.loads((APP / "property.schema.json").read_text(encoding="utf-8"))
    props = next(d["properties"] for d in schema["$defs"].values() if "paneEntities" in d.get("properties", {}))
    assert {"shutter", "shutterEntity", "rainWarn", "shutterStyle", "curtainSide", "panes", "hinge", "paneHinges", "openOutward", "shutterParts", "shutterEntities", "noWatch"} <= set(props)
    assert "fixed" in props["paneHinges"]["items"]["enum"] and props["panes"]["maximum"] == importer.MAX_PANES


def test_export_then_import_reproduces_the_plan():
    layout, plot, _, summary = importer.build_layout(example("house"))
    again = importer.layout_to_property(layout, "x")
    layout2, plot2, rep, summary2 = importer.build_layout(again)
    assert layout2 is not None and not rep.errors
    for k in ("floors", "rooms", "walls", "openings", "devices"):
        assert summary[k] == summary2[k], k
    assert plot2 == plot


# ---------- API
async def test_api_dry_run_writes_nothing_and_import_creates_a_new_house(client):
    before = await (await client.get("/api/houses")).json()
    r = await client.post("/api/import?dryRun=1", json=example("flat"))
    j = await r.json()
    assert r.status == 200 and j["ok"] and j["dryRun"] and j["summary"]["rooms"] == 4
    assert await (await client.get("/api/houses")).json() == before
    r = await client.post("/api/import?name=Mein%20Test", json=example("house"))
    j = await r.json()
    assert r.status == 200 and j["name"] == "Mein Test" and j["summary"]["floors"] == 4
    houses = await (await client.get("/api/houses")).json()
    assert len(houses) == len(before) + 1
    lay = await (await client.get(f"/api/layout?house={j['id']}")).json()
    assert len(lay["floors"]) == 4 and lay["plot"]["boundary"]
    # the other house is untouched
    assert (await (await client.get("/api/layout")).json())["floors"][0]["name"] == "Erdgeschoss"


async def test_api_rejects_bad_input_with_paths(client):
    r = await client.post("/api/import", data="nope")
    assert r.status == 400
    r = await client.post("/api/import", json={"schemaVersion": 1, "building": {"floors": [{"rooms": [{"points": [[0, 0]]}]}]}})
    j = await r.json()
    assert r.status == 400 and j["errors"][0]["path"].endswith("points")
    assert len(await (await client.get("/api/houses")).json()) == 1


async def test_api_geojson_and_export_and_helpers(client):
    gj = {"type": "Polygon", "coordinates": [[[8.6, 49.4], [8.6003, 49.4], [8.6003, 49.4002], [8.6, 49.4002], [8.6, 49.4]]]}
    r = await client.post("/api/import?dryRun=1", json=gj)
    j = await r.json()
    assert r.status == 200 and j["fromGeoJSON"] and j["summary"]["walls"] == 4
    exp = await client.get("/api/export/property")
    assert exp.status == 200 and "attachment" in exp.headers["Content-Disposition"]
    assert (await exp.json())["schemaVersion"] == 1
    assert (await client.get("/api/import/schema")).status == 200
    assert (await client.get("/api/import/examples/flat")).status == 200
    assert (await client.get("/api/import/examples/..%2Fserver")).status in (404, 400)
    assert (await client.get("/api/import/examples/nope")).status == 404


async def test_api_house_limit(client):
    for i in range(server.MAX_HOUSES - 1):
        assert (await client.post("/api/import", json=example("flat"))).status == 200
    r = await client.post("/api/import", json=example("flat"))
    assert r.status == 400


# ---------- roof dormers (Gauben) through the import / export API
def roof_house(dormers, roof_type="gable"):
    return {"schemaVersion": 1, "building": {"roof": {"type": roof_type, "pitch": 38, "dormers": dormers},
                                             "floors": [{"name": "EG", "kind": "floor", "rooms": [{"name": "R", "points": [[0, 0], [8, 0], [8, 5], [0, 5]]}]}]}}


def roof_of(layout):
    return next(f for f in layout["floors"] if f["kind"] == "roof")["roof"]


def test_dormers_are_imported_and_cleaned():
    layout, _, rep, _ = importer.build_layout(roof_house([
        {"side": "b", "pos": 0.25, "w": 2, "type": "flat", "win": False}, {"side": 0}, {"side": 7, "type": "round", "w": 99}, "junk"]))
    d = roof_of(layout)["dormers"]
    assert len(d) == 3 and [x["side"] for x in d] == [1, 0, 0]
    assert d[0] == {"id": "dm1", "side": 1, "type": "flat", "win": False, "pos": 0.25, "w": 2.0, "hw": 1.2, "eave": 0.8}
    assert d[1]["type"] == "gable" and d[1]["win"] is True and d[1]["pos"] == 0.5          # defaults
    assert d[2]["type"] == "gable" and d[2]["w"] == 1.6 and d[2]["side"] == 0               # bad values fall back
    paths = [w["path"] for w in rep.warnings]
    assert any(p.endswith("[2].side") for p in paths) and any(p.endswith("[2].type") for p in paths) and any(p.endswith("[2].w") for p in paths)
    assert any(p.endswith("dormers[3]") for p in paths) and not rep.errors


def test_a_long_shed_dormer_keeps_its_length_and_pitch():
    layout, _, rep, _ = importer.build_layout(roof_house([
        {"side": "a", "pos": 0.6, "w": 7, "hw": 2.2, "eave": 0.4, "type": "shed", "sp": 12, "win": False},
        {"type": "shed", "sp": 80}, {"type": "gable", "sp": 12}]))
    d = roof_of(layout)["dormers"]
    assert d[0] == {"id": "dm1", "side": 0, "type": "shed", "win": False, "pos": 0.6, "w": 7.0, "hw": 2.2, "eave": 0.4, "sp": 12.0}
    assert d[1]["sp"] == 15 and any(w["path"].endswith("[1].sp") for w in rep.warnings)    # too steep: the default
    assert "sp" not in d[2]                                                                 # only a shed dormer has its own pitch
    g = importer._dormers(rep, "x", [{"type": "gable", "w": 12, "gp": 40}, {"type": "gable", "gp": 2}, {"type": "flat", "gp": 40}])
    assert g[0]["gp"] == 40 and g[0]["w"] == 12 and g[1]["gp"] == 28 and "gp" not in g[2]   # a gable dormer's own pitch (#621), up to 30 m wide


def test_roof_steps_are_imported_and_cleaned():
    house = roof_house([])
    house["building"]["roof"]["steps"] = [{"side": "a", "at": 0, "out": -0.5}, {"side": 1, "at": 6, "out": 0.8}, {"side": 2, "at": 1, "out": 0}, {"at": 3}]
    layout, _, rep, _ = importer.build_layout(house)
    assert roof_of(layout)["steps"] == [{"side": 0, "at": 0.0, "out": -0.5}, {"side": 1, "at": 6.0, "out": 0.8}]
    assert sum(1 for w in rep.warnings if ".steps[" in w["path"]) == 2
    hip = roof_house([], "hip")
    hip["building"]["roof"]["steps"] = [{"side": 0, "at": 1, "out": 1}]
    layout, _, rep, _ = importer.build_layout(hip)
    assert "steps" not in roof_of(layout) and any(w["path"].endswith("roof.steps") for w in rep.warnings)


def test_dormers_on_a_flat_roof_are_dropped_with_a_warning():
    layout, _, rep, _ = importer.build_layout(roof_house([{"side": 0}], "flat"))
    assert "dormers" not in roof_of(layout) and any(w["path"].endswith("roof.dormers") for w in rep.warnings)


def test_at_most_twenty_dormers():
    layout, _, rep, _ = importer.build_layout(roof_house([{"pos": i / 30} for i in range(25)]))
    assert len(roof_of(layout)["dormers"]) == 20 and any("first 20" in w["message"] for w in rep.warnings)


def test_the_house_example_has_dormers():
    layout, _, rep, _ = importer.build_layout(example("house"))
    assert len(roof_of(layout)["dormers"]) == 2 and not rep.warnings


async def test_dormers_survive_import_and_export_over_the_api(client):
    r = await client.post("/api/import?name=Gauben", json=roof_house([{"side": "a", "pos": 0.3, "w": 1.8}]))
    assert r.status == 200, await r.text()
    hid = (await r.json())["id"]
    exp = await (await client.get(f"/api/export/property?house={hid}")).json()
    d = next(f for f in exp["building"]["floors"] if f["kind"] == "roof")["roof"]["dormers"]
    assert d[0]["pos"] == 0.3 and d[0]["w"] == 1.8
    again, _, rep, _ = importer.build_layout(exp)
    assert roof_of(again)["dormers"][0]["w"] == 1.8 and not rep.errors


def test_schema_describes_dormers():
    schema = json.loads((APP / "property.schema.json").read_text(encoding="utf-8"))
    assert {"side", "pos", "w", "hw", "eave", "type", "win"} <= set(schema["$defs"]["roof"]["properties"]["dormers"]["items"]["properties"])


# ---------- further roofs on one house (#125)
def two_roofs(parts):
    return {"schemaVersion": 1, "building": {"roof": {"type": "gable", "pitch": 35, "box": {"x0": 0, "x1": 8, "z0": 0, "z1": 5}, "parts": parts},
            "floors": [{"name": "EG", "kind": "floor", "rooms": [{"name": "R", "points": [[0, 0], [8, 0], [8, 5], [0, 5]]}]},
                       {"name": "Anbau", "kind": "floor", "rooms": [{"name": "A", "points": [[8, 0], [11, 0], [11, 4], [8, 4]]}]}]}}


def test_further_roofs_are_imported_with_their_floor():
    layout, _, rep, _ = importer.build_layout(two_roofs([
        {"name": "Anbau", "type": "flat", "box": {"x0": 8, "x1": 11, "z0": 0, "z1": 4}, "level": 1},
        {"type": "hip", "pitch": 20, "box": {"x0": 0, "x1": 3, "z0": 5, "z1": 7}}, {"type": "flat"}, "junk"]))
    parts = roof_of(layout)["parts"]
    assert len(parts) == 2 and not rep.errors
    assert parts[0]["name"] == "Anbau" and parts[0]["type"] == "flat" and parts[0]["id"] == "rp1"
    assert parts[0]["level"] == next(f["id"] for f in layout["floors"] if f["name"] == "Anbau")        # the index became the floor id
    assert "level" not in parts[1] and parts[1]["type"] == "hip" and parts[1]["pitch"] == 20.0
    assert sum("needs a box" in w["message"] for w in rep.warnings) == 2        # the two without a usable box are dropped


def test_further_roofs_bad_level_and_limit():
    layout, _, rep, _ = importer.build_layout(two_roofs([{"box": {"x0": 0, "x1": 2, "z0": 0, "z1": 2}, "level": 9}] +
                                                        [{"box": {"x0": i, "x1": i + 1, "z0": 0, "z1": 1}} for i in range(10)]))
    parts = roof_of(layout)["parts"]
    assert len(parts) == 8 and "level" not in parts[0] and any("not a floor" in w["message"] for w in rep.warnings)


def test_shed_roof_gables_and_a_canopy_are_imported_and_exported():
    """#628: a shed roof (Pultdach) with its high side, the overhang at the gables, the gable wall switched off, a further roof as high
    as the main roof and moved down (a canopy); nonsense is dropped with a warning"""
    layout, _, rep, _ = importer.build_layout(two_roofs([
        {"name": "Vordach", "type": "shed", "pitch": 10, "high": "z0", "gableWall": False, "gableOver": 0.1, "level": "main", "dy": -0.6,
         "box": {"x0": 0, "x1": 8, "z0": 5, "z1": 7.5}, "dormers": [{"side": 0}], "ridge": "x"},
        {"type": "shed", "high": "up", "gableOver": 7, "dy": 99, "box": {"x0": 0, "x1": 2, "z0": 7.5, "z1": 9}}]))
    main, (can, bad) = roof_of(layout), roof_of(layout)["parts"]
    assert main["type"] == "gable" and "gableWall" not in main and "gableOver" not in main
    assert (can["type"], can["high"], can["gableWall"], can["gableOver"], can["level"], can["dy"]) == ("shed", "z0", False, 0.1, "main", -0.6)
    assert "dormers" not in can and "ridge" not in can
    assert bad["high"] == "z0" and "gableOver" not in bad and "dy" not in bad
    msgs = " | ".join(w["message"] for w in rep.warnings)
    assert "shed roof has no dormers" in msgs and "high must be one of" in msgs and "gableOver must be" in msgs and "dy must be" in msgs
    back = importer.layout_to_property(layout)["building"]["floors"][-1]["roof"]["parts"][0]
    assert back["level"] == "main" and back["dy"] == -0.6 and back["high"] == "z0" and back["gableWall"] is False
    again, _, rep2, _ = importer.build_layout(importer.layout_to_property(layout))
    assert not rep2.errors and roof_of(again)["parts"][0]["level"] == "main"
    steps, _, rep4, _ = importer.build_layout({"schemaVersion": 1, "building": {"roof": {"type": "shed", "steps": [{"side": 0, "at": 1, "out": 1}]},
                                                                                   "floors": [{"name": "EG", "kind": "floor", "rooms": [{"points": [[0, 0], [4, 0], [4, 4], [0, 4]]}]}]}})
    assert "steps" not in roof_of(steps) and any("shed roof has no steps" in w["message"] for w in rep4.warnings)


def test_schema_describes_shed_roofs_and_gables():
    schema = json.loads((APP / "property.schema.json").read_text(encoding="utf-8"))
    roof = schema["$defs"]["roof"]["properties"]
    assert set(roof["type"]["enum"]) == importer.ROOF_TYPES and roof["high"]["enum"] == list(importer.SHED_HIGH)
    assert {"gableOver", "gableWall"} <= set(roof) and {"dy", "level"} <= set(schema["$defs"]["roofPart"]["properties"])
    js = (APP / "static" / "roofshape.js").read_text(encoding="utf-8")
    assert "export const SHED_HIGH = ['z0', 'z1', 'x0', 'x1'];" in js and "export const ROOF_TYPES = ['gable', 'hip', 'flat', 'shed'];" in js


async def test_further_roofs_survive_import_and_export(client):
    r = await client.post("/api/import?name=Dach2", json=two_roofs([{"name": "Anbau", "type": "flat", "box": {"x0": 8, "x1": 11, "z0": 0, "z1": 4}, "level": 1}]))
    assert r.status == 200, await r.text()
    hid = (await r.json())["id"]
    exp = await (await client.get(f"/api/export/property?house={hid}")).json()
    roof = next(f for f in exp["building"]["floors"] if f["kind"] == "roof")["roof"]
    assert roof["parts"][0]["level"] == 1 and roof["parts"][0]["name"] == "Anbau" and "id" not in roof["parts"][0]
    r2 = await client.post("/api/import?name=Dach3", json=exp)
    assert r2.status == 200, await r2.text()


def _prop(devs):
    return square_flat(rooms=[{"name": "R", "points": [[0, 0], [5, 0], [5, 4], [0, 4]]}], devices=devs)


def test_cables_and_kitchen_run_import_and_round_trip():
    spec = _prop([{"type": "solarpanel", "x": 1, "z": 1, "id": "p", "feeds": "w", "entity": "sensor.pv"},
                  {"type": "inverter", "x": 2, "z": 1, "id": "w"},
                  {"type": "kitchenrun", "x": 3, "z": 3, "legs": [["base", "nonsense", "sink"], ["stove"]], "upper": False, "depth": 0.7}])
    layout, _, rep, _ = importer.build_layout(spec)
    pv, inv, kit = layout["floors"][0]["devices"]
    assert pv["cables"] == [{"id": pv["cables"][0]["id"], "to": inv["id"], "route": "air"}] and "_key" not in pv and "_cables" not in pv and "_key" not in inv
    assert kit["legs"] == [["base", "sink"], ["stove"]] and kit["upper"] is False and kit["depth"] == 0.7
    back = importer.layout_to_property(layout)
    bd = back["building"]["floors"][0]["devices"]
    assert bd[0]["cables"] == [{"to": bd[1]["id"], "route": "air"}] and bd[1]["id"] and bd[2]["legs"] == [["base", "sink"], ["stove"]]
    assert importer.build_layout(back)[0]["floors"][0]["devices"][0]["cables"]


def test_cable_to_unknown_device_is_dropped_with_a_warning():
    layout, _, rep, _ = importer.build_layout(_prop([{"type": "inverter", "x": 1, "z": 1, "feeds": "nope"}]))
    assert "cables" not in layout["floors"][0]["devices"][0]
    assert any("cable" in str(w) for w in rep.warnings)


def test_kitchen_modules_match_kitchen_js():
    js = (APP / "static" / "kitchen.js").read_text(encoding="utf-8")
    mods = re.search(r"MOD_W = \{(.*?)\}", js).group(1)
    assert tuple(re.findall(r"(\w+):", mods)) == importer.KITCHEN_MODULES


def test_closet_lists_match_closet_js():
    js = (APP / "static" / "closet.js").read_text(encoding="utf-8")
    for name, value in (("FILLS", importer.CLOSET_FILLS), ("FRONTS", importer.CLOSET_FRONTS), ("SIDES", importer.CLOSET_SIDES),
                        ("HANDLES", importer.CLOSET_HANDLES), ("METALS", importer.CLOSET_METALS), ("DOORS", importer.CLOSET_DOORS)):
        assert tuple(re.findall(r"'(\w+)'", re.search(rf"export const {name} = \[(.*?)\]", js).group(1))) == value, name


def test_closet_is_cleaned_and_survives_the_round_trip():
    cab = {"cols": [{"w": 0.6, "fill": "rail", "front": "mirror", "hinge": "r"}, {"w": 9, "fill": "drawers", "n": 3, "front": "glass"},
                    {"fill": "nonsense", "low": 2}, "junk"],
           "h": 2.2, "d": 0.6, "slopes": [{"side": "left", "low": 1.1, "deg": 38}, {"side": "left", "low": 2}, {"side": "up"}, {"side": "back", "low": 9, "deg": 99}],
           "body": "#3D4045", "front": "red", "handle": "knob", "metal": "gold", "doors": "sliding", "led": True}
    layout, _, rep, _ = importer.build_layout(_prop([{"type": "closet", "x": 3, "z": 3, "cab": cab}, {"type": "closet", "x": 1, "z": 1}]))
    c, plain = (d["cab"] for d in layout["floors"][0]["devices"])
    assert c["cols"] == [{"w": 0.6, "fill": "rail", "front": "mirror", "hinge": "r"}, {"w": 2, "fill": "drawers", "n": 3},
                         {"w": 0.5, "fill": "shelves", "n": 4, "low": 2, "front": "door"}, {"w": 0.5, "fill": "shelves", "n": 4, "front": "door"}]
    assert c["slopes"] == [{"side": "left", "low": 1.1, "deg": 38}, {"side": "back", "low": 2.2, "deg": 75}]
    assert (c["body"], c["front"], c["handle"], c["metal"], c["doors"], c["led"]) == ("#3d4045", "#f1efe9", "knob", "steel", "sliding", True)
    assert len(plain["cols"]) == 3 and plain["slopes"] == [] and plain["h"] == 2.2
    again, _, _, _ = importer.build_layout(importer.layout_to_property(layout))      # export and import again: the cabinet is the same
    assert again["floors"][0]["devices"][0]["cab"] == c


def test_several_cables_with_routes_and_a_cable_to_another_floor():
    spec = {"schemaVersion": 1, "building": {"floors": [
        {"name": "EG", "kind": "floor", "rooms": [{"name": "R", "points": [[0, 0], [5, 0], [5, 4], [0, 4]]}], "devices": [
            {"type": "houseentry", "x": 1, "z": 1, "id": "in", "cables": [{"to": "box", "route": "floor"}]},
            {"type": "fusebox", "x": 2, "z": 1, "id": "box", "cables": [{"to": "wr", "route": "through"}, {"to": "in", "route": "bogus"}, {"to": "nope"}]}]},
        {"name": "OG", "kind": "floor", "rooms": [{"name": "O", "points": [[0, 0], [5, 0], [5, 4], [0, 4]]}], "devices": [
            {"type": "inverter", "x": 2, "z": 1, "id": "wr"}]}]}}
    layout, _, rep, _ = importer.build_layout(spec)
    entry, box = layout["floors"][0]["devices"]
    wr = layout["floors"][1]["devices"][0]
    assert [c["route"] for c in box["cables"]] == ["through", "floor"] and box["cables"][0]["to"] == wr["id"] and box["cables"][1]["to"] == entry["id"]
    assert any("nope" in str(w) for w in rep.warnings)
    back = importer.layout_to_property(layout)["building"]["floors"]
    assert back[0]["devices"][1]["cables"][0] == {"to": back[1]["devices"][0]["id"], "route": "through"}


def test_kitchen_module_with_own_width_survives_import_and_export():
    spec = _prop([{"type": "kitchenrun", "x": 3, "z": 3, "legs": [["base", {"m": "dish", "w": 0.45}, {"m": "sink", "w": 9}, {"m": "nonsense", "w": 1}]]}])
    layout, _, _, _ = importer.build_layout(spec)
    assert layout["floors"][0]["devices"][0]["legs"] == [["base", {"m": "dish", "w": 0.45}]]
    back = importer.layout_to_property(layout)["building"]["floors"][0]["devices"][0]
    assert back["legs"] == [["base", {"m": "dish", "w": 0.45}]]


def test_kitchen_module_without_wall_cabinet_survives_import_and_export():
    spec = _prop([{"type": "kitchenrun", "x": 3, "z": 3, "legs": [[{"m": "base", "up": False}, {"m": "dish", "w": 0.45, "up": False}, {"m": "sink", "up": True}, {"m": "stove", "up": "no"}]]}])
    layout, _, rep, _ = importer.build_layout(spec)
    want = [[{"m": "base", "up": False}, {"m": "dish", "w": 0.45, "up": False}, "sink", "stove"]]
    assert layout["floors"][0]["devices"][0]["legs"] == want and not rep.errors
    back = importer.layout_to_property(layout)["building"]["floors"][0]["devices"][0]
    assert back["legs"] == want


def test_cable_kind_and_own_sensor_survive_import_and_export():
    spec = _prop([{"type": "battery", "x": 1, "z": 1, "id": "b", "cables": [{"to": "f", "kind": "battery", "entity": "sensor.bat_w"}, {"to": "f", "kind": "bogus"}]},
                  {"type": "fusebox", "x": 2, "z": 1, "id": "f"}])
    layout, _, _, _ = importer.build_layout(spec)
    bat = layout["floors"][0]["devices"][0]
    assert bat["cables"][0]["kind"] == "battery" and bat["cables"][0]["entity"] == "sensor.bat_w" and "kind" not in bat["cables"][1]
    out = importer.layout_to_property(layout)["building"]["floors"][0]["devices"][0]["cables"]
    assert out[0] == {"to": out[0]["to"], "route": "floor", "kind": "battery", "entity": "sensor.bat_w"} and "kind" not in out[1]


def test_battery_charge_sensor_survives_import_and_export():
    spec = _prop([{"type": "battery", "x": 1, "z": 1, "entity": "sensor.bat_pct", "batPower": "sensor.bat_w", "batInvert": True}])
    layout, _, _, _ = importer.build_layout(spec)
    bat = layout["floors"][0]["devices"][0]
    assert bat["batPower"] == "sensor.bat_w" and bat["batInvert"] is True
    back = importer.layout_to_property(layout)["building"]["floors"][0]["devices"][0]
    assert back["batPower"] == "sensor.bat_w" and back["batInvert"] is True


# ---------- solar panel field on the roof (#176)
def test_solar_field_and_mount_survive_import_and_export():
    spec = _prop([{"type": "solarpanel", "x": 1, "z": 1, "cols": 4, "rows": 2, "mount": "flat"},
                  {"type": "solarpanel", "x": 5, "z": 1, "cols": 99, "rows": 1, "mount": "sideways"}])
    layout, _, rep, _ = importer.build_layout(spec)
    a, b = layout["floors"][0]["devices"]
    assert a["cols"] == 4 and a["rows"] == 2 and a["mount"] == "flat"
    assert "cols" not in b and "rows" not in b and "mount" not in b              # 1 is the default, a bad mount means auto
    assert any("cols" in str(w) for w in rep.warnings)
    back = importer.layout_to_property(layout)["building"]["floors"][0]["devices"][0]
    assert back["cols"] == 4 and back["rows"] == 2 and back["mount"] == "flat"


def test_solar_limits_match_solarroof_js_and_schema():
    js = (Path(__file__).parent.parent / "floorplan3d" / "rootfs" / "app" / "static" / "solarroof.js").read_text(encoding="utf-8")
    assert int(re.search(r"MAX_FIELD = (\d+)", js).group(1)) == importer.SOLAR_MAX_FIELD
    assert re.search(r"MOUNTS = \[([^\]]*)\]", js).group(1).replace("'", "").replace(" ", "").split(",") == list(importer.SOLAR_MOUNTS)
    schema = json.loads((Path(importer.__file__).parent / "property.schema.json").read_text(encoding="utf-8"))
    dev = schema["$defs"]["device"]["properties"]
    assert dev["cols"]["maximum"] == importer.SOLAR_MAX_FIELD and dev["mount"]["enum"] == list(importer.SOLAR_MOUNTS)


# ---------- metal bridge (#189)
def test_bridge_length_width_and_railing_survive_import_and_export():
    spec = _prop([{"type": "bridge", "x": 4, "z": 2, "y": 2.8, "len": 3.5, "w": 1.4, "noRail": True}])
    layout, _, rep, _ = importer.build_layout(spec)
    d = layout["floors"][0]["devices"][0]
    assert not rep.errors and d["type"] == "bridge" and d["len"] == 3.5 and d["w"] == 1.4 and d["noRail"] is True and d["y"] == 2.8
    back = importer.layout_to_property(layout)["building"]["floors"][0]["devices"][0]
    assert back["len"] == 3.5 and back["w"] == 1.4 and back["noRail"] is True
    schema = json.loads((Path(importer.__file__).parent / "property.schema.json").read_text(encoding="utf-8"))
    assert {"len", "noRail"} <= set(schema["$defs"]["device"]["properties"])


# ---------- stairs, blocks and floor openings (#191)
def _stairs_spec(stairs, **floor):
    return {"schemaVersion": 1, "building": {"floors": [{"rooms": [{"name": "A", "points": [[0, 0], [8, 0], [8, 6], [0, 6]]}], "stairs": stairs, **floor}]}}


def test_stair_types_match_stairs_js():
    js = (Path(__file__).parent.parent / "floorplan3d" / "rootfs" / "app" / "static" / "stairs.js").read_text(encoding="utf-8")
    assert re.search(r"STAIR_TYPES = \[([^\]]*)\]", js).group(1).replace("'", "").replace(" ", "").split(",") == list(importer.STAIR_TYPES)
    assert int(re.search(r"MAX_FLOORS = (\d+)", js).group(1)) == importer.STAIR_MAX_FLOORS
    assert [float(x) for x in re.search(r"MIN_TREAD = ([\d.]+), MAX_TREAD = ([\d.]+)", js).groups()] == list(importer.STAIR_TREAD)


def test_stairs_are_imported_with_defaults_and_counted():
    layout, _, rep, summary = importer.build_layout(_stairs_spec([{"type": "U", "x": 1, "z": 2}, {"type": "spiral", "x": 7, "z": 1, "floors": 2, "turn": "left", "dir": "down", "name": "Garten"}]))
    assert layout is not None and not rep.errors and summary["stairs"] == 2
    u, sp = layout["floors"][0]["stairs"]
    assert u["type"] == "U" and u["floors"] == 1 and u["w"] == 1.0 and u["tread"] == 0.27 and u["turn"] == "right" and u["dir"] == "up" and u["id"]
    assert sp["w"] == 0.9 and sp["floors"] == 2 and sp["turn"] == "left" and sp["dir"] == "down" and sp["name"] == "Garten" and sp["id"] != u["id"]


def test_stair_bad_values_are_ignored_with_warnings_and_unknown_types_skipped():
    layout, _, rep, summary = importer.build_layout(_stairs_spec([
        {"type": "straight", "x": 1, "z": 1, "floors": 9, "w": 99, "tread": 1, "turn": "up", "dir": "sideways", "rot": "x"},
        {"type": "ladder", "x": 1, "z": 1}]))
    s = layout["floors"][0]["stairs"]
    assert len(s) == 1 and summary["stairs"] == 1 and not rep.errors
    assert (s[0]["floors"], s[0]["w"], s[0]["tread"], s[0]["turn"], s[0]["dir"], s[0]["rot"]) == (1, 1.0, 0.27, "right", "up", 0.0)
    paths = " ".join(w["path"] for w in rep.warnings)
    for key in ("floors", "w", "tread", "turn", "dir", "rot", "stairs[1]"):
        assert key in paths, key


def test_winder_stairs_and_a_solid_wall_stair_are_imported_and_exported():
    """#623: an L / U stair that turns with winder steps, its first flight as long as set; a wall stair with solid steps"""
    layout, _, rep, _ = importer.build_layout(_stairs_spec([
        {"type": "L", "x": 1, "z": 1, "corner": "winder", "winders": 3, "split": 10, "landing": 0.5},
        {"type": "U", "x": 5, "z": 1, "corner": "winder", "winders": 1},
        {"type": "straight", "x": 1, "z": 5, "corner": "winder"},
        {"type": "wall", "x": 8, "z": 1, "path": [[0, 0], [3, 0]], "solid": True}]))
    assert not rep.errors
    l, u, s, w = layout["floors"][0]["stairs"]
    assert (l["corner"], l["winders"], l["split"]) == ("winder", 3, 10) and "landing" not in l, "winders: no deeper landing"
    assert u["corner"] == "winder" and "winders" not in u, "1 winder on a half turn is too few: by itself"
    assert "corner" not in s and w["solid"] is True
    paths = " ".join(x["path"] for x in rep.warnings)
    assert "stairs[1].winders" in paths and "stairs[2]" in paths
    st2 = importer.build_layout(importer.layout_to_property(layout, "x"))[0]["floors"][0]["stairs"]
    assert (st2[0]["corner"], st2[0]["winders"], st2[0]["split"]) == ("winder", 3, 10) and st2[3]["solid"] is True
    js = (Path(__file__).parent.parent / "floorplan3d" / "rootfs" / "app" / "static" / "winders.js").read_text(encoding="utf-8")
    assert "L: [2, 6], U: [3, 10]" in js and importer.STAIR_WINDERS == {"L": (2, 6), "U": (3, 10)}


def test_row_house_stair_with_two_corners_steps_and_storey_height_are_imported_and_exported():
    """#671 (Oely99): an L stair that turns twice the same way, no first flight, steps per floor, the storey height of the house"""
    spec = _stairs_spec([
        {"type": "L", "x": 1, "z": 1, "w": 0.95, "corner": "winder", "winders": 3, "split": 0, "corner2": "winder", "winders2": 5, "split2": 6, "steps": 14},
        {"type": "L", "x": 4, "z": 1, "split": 0, "corner2": "landing", "winders2": 3, "split2": 4},
        {"type": "U", "x": 6, "z": 1, "corner2": "winder"},
        {"type": "straight", "x": 8, "z": 1, "steps": 1}])
    spec["building"]["storeyHeight"] = 2.75
    layout, _, rep, _ = importer.build_layout(spec)
    assert not rep.errors and layout["storeyHeight"] == 2.75
    a, b, u, s = layout["floors"][0]["stairs"]
    assert (a["split"], a["corner2"], a["winders2"], a["split2"], a["steps"]) == (0, "winder", 5, 6, 14)
    assert "split" not in b and b["corner2"] == "landing" and "winders2" not in b and b["split2"] == 4, "0 needs winders; winders2 a winder corner"
    assert "corner2" not in u and "steps" not in s
    paths = " ".join(x["path"] for x in rep.warnings)
    assert "stairs[1].split" in paths and "stairs[2]" in paths and "stairs[3].steps" in paths
    out = importer.layout_to_property(layout, "x")
    assert out["building"]["storeyHeight"] == 2.75
    back = importer.build_layout(out)[0]
    a2 = back["floors"][0]["stairs"][0]
    assert back["storeyHeight"] == 2.75 and (a2["split"], a2["corner2"], a2["winders2"], a2["split2"], a2["steps"]) == (0, "winder", 5, 6, 14)
    assert "storeyHeight" not in importer.build_layout(_stairs_spec([]))[0], "3 m is not stored"
    bad = _stairs_spec([])
    bad["building"]["storeyHeight"] = 1.2
    assert importer.build_layout(bad)[2].errors, "a storey of 1.2 m is refused"
    js = (Path(__file__).parent.parent / "floorplan3d" / "rootfs" / "app" / "static" / "housefloors.js").read_text(encoding="utf-8")
    assert "STOREY_MIN = 2.2, STOREY_MAX = 6" in js and importer.STOREY_HEIGHT == (2.2, 6)


def test_stair_needs_a_position_and_floors_is_a_whole_number():
    _, _, rep, _ = importer.build_layout(_stairs_spec([{"type": "straight", "x": "a", "z": 1}]))
    assert rep.errors and "stairs[0]" in rep.errors[0]["path"]
    layout, _, rep, _ = importer.build_layout(_stairs_spec([{"type": "straight", "x": 1, "z": 1, "floors": 2.5}, {"type": "straight", "x": 1, "z": 1, "floors": True}]))
    assert [s["floors"] for s in layout["floors"][0]["stairs"]] == [1, 1] and len(rep.warnings) == 2


def test_wall_stair_path_is_relative_and_a_path_not_starting_at_zero_is_moved():
    layout, _, rep, _ = importer.build_layout(_stairs_spec([{"type": "wall", "x": 1.6, "z": 0.1, "path": [[0, 0], [2.3, 0], [2.3, 4.9]], "floors": 2},
                                                           {"type": "wall", "x": 0, "z": 0, "path": [[1, 1], [3, 1], [3, 4]]}]))
    a, b = layout["floors"][0]["stairs"]
    assert not rep.errors and a["path"] == [[0, 0], [2.3, 0], [2.3, 4.9]] and a["floors"] == 2 and (a["x"], a["z"]) == (1.6, 0.1)
    assert b["path"] == [[0, 0], [2, 0], [2, 3]] and (b["x"], b["z"]) == (1, 1)


def test_wall_stair_without_a_usable_path_is_an_error():
    for bad in (None, [], [[0, 0]], [[0, 0], [0, 0]], [[0, 0], ["a", 1]], [[0, 0]] + [[i, 0] for i in range(1, 40)]):
        spec = {"type": "wall", "x": 1, "z": 1}
        if bad is not None:
            spec["path"] = bad
        layout, _, rep, _ = importer.build_layout(_stairs_spec([spec]))
        assert layout is None and any("path" in e["path"] for e in rep.errors), bad


def test_stairs_shift_with_the_building_origin_but_the_path_does_not():
    spec = _stairs_spec([{"type": "wall", "x": 1, "z": 1, "path": [[0, 0], [2, 0]]}])
    spec["building"]["origin"] = [10, 20]
    layout, _, _, _ = importer.build_layout(spec)
    st = layout["floors"][0]["stairs"][0]
    assert (st["x"], st["z"], st["path"]) == (11, 21, [[0, 0], [2, 0]])


def test_blocks_and_holes_are_imported_and_shifted_by_the_origin():
    spec = _stairs_spec([], blocks=[{"name": "Anbau", "points": [[8, 0], [11, 0], [11, 4], [8, 4]], "h": 3}, {"points": [[0, 0], [2, 0], [2, 2]]}],
                        holes=[{"points": [[2, 1], [4, 1], [4, 3], [2, 3]]}])
    spec["building"]["origin"] = [1, 2]
    layout, _, rep, _ = importer.build_layout(spec)
    f = layout["floors"][0]
    assert f["blocks"][0]["name"] == "Anbau" and f["blocks"][0]["h"] == 3.0 and f["blocks"][0]["points"][0] == [9, 2]
    assert not rep.errors and f["blocks"][1]["name"] == "Block 2" and f["blocks"][1]["points"][0] == [1, 2]      # a block without a name is numbered
    assert f["holes"][0]["points"][0] == [3, 3]


def test_stairs_blocks_and_holes_survive_export_and_import():
    spec = _stairs_spec([{"type": "L", "x": 1, "z": 1, "rot": 90, "w": 1.1, "turn": "left", "floors": 2},
                         {"type": "wall", "x": 1.6, "z": 0.1, "turn": "right", "floors": 2, "path": [[0, 0], [2.3, 0], [2.3, 4.9]], "name": "Haupttreppe"}],
                        blocks=[{"name": "Anbau", "points": [[8, 0], [11, 0], [11, 4], [8, 4]], "h": 3}], holes=[{"points": [[2, 1], [4, 1], [4, 3], [2, 3]]}])
    layout, _, _, summary = importer.build_layout(spec)
    out = importer.layout_to_property(layout)
    fl = out["building"]["floors"][0]
    assert len(fl["stairs"]) == 2 and fl["stairs"][1]["path"] == [[0, 0], [2.3, 0], [2.3, 4.9]] and "id" not in fl["stairs"][0]
    assert fl["blocks"][0]["h"] == 3.0 and fl["holes"][0]["points"][0] == [2, 1]
    layout2, _, rep, summary2 = importer.build_layout(out)
    assert layout2 is not None and not rep.errors and summary2["stairs"] == summary["stairs"] == 2
    strip = lambda s: {k: v for k, v in s.items() if k != "id"}
    assert [strip(s) for s in layout2["floors"][0]["stairs"]] == [strip(s) for s in layout["floors"][0]["stairs"]]
    assert [{k: v for k, v in b.items() if k != "id"} for b in layout2["floors"][0]["blocks"]] == [{k: v for k, v in b.items() if k != "id"} for b in layout["floors"][0]["blocks"]]
    assert layout2["floors"][0]["holes"][0]["points"] == layout["floors"][0]["holes"][0]["points"]


def test_export_of_a_layout_made_in_the_editor_keeps_its_stairs():
    editor = {"version": 1, "floors": [{"id": "f1", "name": "EG", "kind": "floor", "walls": [], "devices": [], "blocks": [], "holes": [],
              "rooms": [{"id": "r", "name": "A", "color": "#b89b74", "points": [[0, 0], [4, 0], [4, 4], [0, 4]]}],
              "stairs": [{"id": "s1", "name": "Wall stair", "type": "wall", "w": 0.9, "tread": 0.27, "turn": "right", "dir": "up", "floors": 2, "rot": 0, "x": 1.6, "z": 0.1, "path": [[0, 0], [2.3, 0], [2.3, 3.9]]}]}]}
    st = importer.layout_to_property(editor)["building"]["floors"][0]["stairs"][0]
    assert st["type"] == "wall" and st["floors"] == 2 and st["path"][-1] == [2.3, 3.9] and st["name"] == "Wall stair"
    assert "holes" not in importer.layout_to_property(editor)["building"]["floors"][0]


def test_schema_describes_stairs_blocks_and_holes():
    schema = json.loads((Path(importer.__file__).parent / "property.schema.json").read_text(encoding="utf-8"))
    d = schema["$defs"]
    assert d["stair"]["properties"]["type"]["enum"] == list(importer.STAIR_TYPES)
    assert d["stair"]["properties"]["floors"]["maximum"] == importer.STAIR_MAX_FLOORS
    assert {"stairs", "blocks", "holes"} <= set(d["floor"]["properties"])
    assert "path" in d["stair"]["properties"] and "block" in d and "hole" in d


def test_a_block_or_hole_that_is_too_small_is_an_error_with_its_path():
    layout, _, rep, _ = importer.build_layout(_stairs_spec([], holes=[{"points": [[0, 0], [0.3, 0], [0.3, 0.3]]}]))
    assert layout is None and any("holes[0]" in e["path"] for e in rep.errors)


async def test_stairs_survive_import_and_export_over_the_api(client):
    spec = _stairs_spec([{"type": "wall", "x": 1.6, "z": 0.1, "floors": 2, "path": [[0, 0], [2.3, 0], [2.3, 4.9]]}, {"type": "spiral", "x": 7, "z": 1, "floors": 2}],
                        holes=[{"points": [[2, 1], [4, 1], [4, 3], [2, 3]]}])
    r = await client.post("/api/import?dryRun=1", json=spec)
    j = await r.json()
    assert r.status == 200 and j["ok"] and j["summary"]["stairs"] == 2
    r = await client.post("/api/import?name=Treppen", json=spec)
    assert r.status == 200, await r.text()
    hid = (await r.json())["id"]
    lay = await (await client.get(f"/api/layout?house={hid}")).json()
    assert [s["type"] for s in lay["floors"][0]["stairs"]] == ["wall", "spiral"] and lay["floors"][0]["holes"]
    exp = await (await client.get(f"/api/export/property?house={hid}")).json()
    assert [s["type"] for s in exp["building"]["floors"][0]["stairs"]] == ["wall", "spiral"] and exp["building"]["floors"][0]["stairs"][0]["path"][1] == [2.3, 0]
    bad = await client.post("/api/import?dryRun=1", json=_stairs_spec([{"type": "wall", "x": 1, "z": 1}]))
    assert bad.status == 400 and any("path" in e["path"] for e in (await bad.json())["errors"])


def test_wall_stair_landing_length_survives_import_and_export_and_matches_stairs_js():
    js = (Path(__file__).parent.parent / "floorplan3d" / "rootfs" / "app" / "static" / "stairs.js").read_text(encoding="utf-8")
    assert int(re.search(r"MAX_LANDING = (\d+)", js).group(1)) == importer.STAIR_MAX_LANDING
    layout, _, rep, _ = importer.build_layout(_stairs_spec([{"type": "wall", "x": 0, "z": 0, "path": [[0, 0], [3, 0], [3, 3]], "landing": 1.2},
                                                           {"type": "wall", "x": 4, "z": 0, "path": [[0, 0], [2, 0]], "landing": 7}]))
    a, b = layout["floors"][0]["stairs"]
    assert a["landing"] == 1.2 and "landing" not in b and any("landing" in str(w) for w in rep.warnings)
    back = importer.layout_to_property(layout)["building"]["floors"][0]["stairs"][0]
    assert back["landing"] == 1.2


def test_l_and_u_stair_landing_survives_import_and_export_straight_has_none():
    layout, _, rep, _ = importer.build_layout(_stairs_spec([{"type": "U", "x": 0, "z": 0, "landing": 0.8}, {"type": "L", "x": 4, "z": 0, "landing": 0.5},
                                                           {"type": "straight", "x": 8, "z": 0, "landing": 1}]))
    u, l, s = layout["floors"][0]["stairs"]
    assert u["landing"] == 0.8 and l["landing"] == 0.5 and "landing" not in s and not rep.errors
    back = importer.layout_to_property(layout)["building"]["floors"][0]["stairs"]
    assert [b.get("landing") for b in back] == [0.8, 0.5, None]


def test_bridge_height_difference_survives_import_and_export():
    layout, _, rep, _ = importer.build_layout(_prop([{"type": "bridge", "x": 4, "z": 2, "y": 0, "len": 3, "rise": -0.35}]))
    assert not rep.errors and layout["floors"][0]["devices"][0]["rise"] == -0.35
    assert importer.layout_to_property(layout)["building"]["floors"][0]["devices"][0]["rise"] == -0.35


# ---------- the show house "everything in it" (examples/showcase.json): one house that uses every part of the format
def test_showcase_uses_everything_the_format_knows():
    data = example("showcase")
    text = json.dumps(data)
    layout, plot, rep, summary = importer.build_layout(data)
    assert layout is not None and not rep.errors and not rep.warnings, (rep.errors, rep.warnings)
    devices = [d for f in layout["floors"] for d in f["devices"]]
    missing = set(importer.DEVICE_TYPES) - {d["type"] for d in devices}
    assert not missing, f"add these device types to examples/showcase.json (and docs/examples): {sorted(missing)}"
    assert all(f'"preset": "{p}"' in text for p in importer.OPENING_PRESETS), [p for p in importer.OPENING_PRESETS if f'"preset": "{p}"' not in text]
    assert {s["type"] for f in layout["floors"] for s in f["stairs"]} == set(importer.STAIR_TYPES)
    assert [f["kind"] for f in layout["floors"]] == ["basement", "floor", "floor", "roof"] and plot["boundary"]
    roof = layout["floors"][-1]["roof"]
    assert {d["type"] for d in roof["dormers"]} == importer.DORMER_TYPES and roof["steps"] and roof["parts"][0]["level"]
    assert len(roof["skylights"]) == 2                                                     # roof windows (#643)
    assert any(f["blocks"] for f in layout["floors"]) and any(f["holes"] for f in layout["floors"])
    assert any(r.get("terrace") for f in layout["floors"] for r in f["rooms"])
    cables = [c for d in devices for c in d.get("cables", [])]
    assert {c["route"] for c in cables} == set(importer.CABLE_ROUTES) and {c["kind"] for c in cables} == set(importer.CABLE_KINDS)
    ops = [o for f in layout["floors"] for w in f["walls"] for o in w["openings"]]
    assert any(o.get("shutterEntity") for o in ops) and any(o.get("paneEntities") for o in ops) and {o["style"] for o in ops} >= importer.WINDOW_STYLES
    assert summary["devices"] >= len(importer.DEVICE_TYPES) and summary["stairs"] == 5


def test_examples_in_docs_are_the_ones_the_add_on_serves():
    docs = Path(__file__).parent.parent / "docs" / "examples"
    for f in (APP / "examples").glob("*.json"):
        assert (docs / f.name).read_text(encoding="utf-8") == f.read_text(encoding="utf-8"), f.name


def test_examples_follow_the_schema_and_the_schema_knows_every_device_type():
    jsonschema = pytest.importorskip("jsonschema")
    schema = json.loads((APP / "property.schema.json").read_text(encoding="utf-8"))
    assert schema["$defs"]["device"]["properties"]["type"]["enum"] == sorted(importer.DEVICE_TYPES)
    dormer = schema["$defs"]["roof"]["properties"]["dormers"]["items"]["properties"]
    assert set(dormer["type"]["enum"]) == importer.DORMER_TYPES and "sp" in dormer and "steps" in schema["$defs"]["roof"]["properties"]
    for name in ("flat", "house", "showcase"):
        jsonschema.validate(example(name), schema)


def test_a_roof_terrace_gets_a_railing_not_walls():
    rooms = [{"name": "Zimmer", "points": [[0, 0], [4, 0], [4, 3], [0, 3]]}, {"name": "Terrasse", "points": [[4, 0], [7, 0], [7, 3], [4, 3]], "terrace": True}]
    for extra in ({}, {"footprint": [[0, 0], [4, 0], [4, 3], [0, 3]]}):
        layout, _, rep, _ = importer.build_layout(square_flat(rooms=rooms, **extra))
        walls = layout["floors"][0]["walls"]
        assert not rep.warnings and len(walls) == 4 and all(max(w["a"][0], w["b"][0]) <= 4 for w in walls)      # the house wall stays, the open sides do not
        shared = next(w for w in walls if w["a"][0] == w["b"][0] == 4)
        assert shared["thickness"] == 0.3                                                                     # the wall to the terrace is an outer wall


def test_a_balcony_keeps_its_railing_and_supports():                                  # #646
    rooms = [{"name": "Zimmer", "points": [[0, 0], [4, 0], [4, 3], [0, 3]]},
             {"name": "Balkon", "points": [[4, 0], [6, 0], [6, 3], [4, 3]], "terrace": True, "rail": "glass", "posts": True},
             {"name": "Dach", "points": [[0, 3], [4, 3], [4, 5], [0, 5]], "terrace": True, "rail": "gold"},
             {"name": "Flur", "points": [[0, 5], [4, 5], [4, 6], [0, 6]], "rail": "wood", "posts": True}]
    layout, _, rep, _ = importer.build_layout(square_flat(rooms=rooms))
    by = {r["name"]: r for r in layout["floors"][0]["rooms"]}
    assert by["Balkon"]["rail"] == "glass" and by["Balkon"]["posts"] is True
    assert "rail" not in by["Dach"] and any(w["path"].endswith(".rail") for w in rep.warnings)   # unknown: metal, with a warning
    assert "rail" not in by["Flur"] and "posts" not in by["Flur"]                        # only an open room has a railing
    again = {r["name"]: r for r in importer.build_layout(importer.layout_to_property(layout, "x"))[0]["floors"][0]["rooms"]}
    assert again["Balkon"]["rail"] == "glass" and again["Balkon"]["posts"] is True


def test_a_balcony_keeps_its_railing_side_by_side():                                  # 5.14.0: off, from … to, a gate
    sides = [None, {"off": True}, {"from": 0.5, "to": 2.5, "gate": {"at": 1.5, "w": 0.8}}, "x", {"gate": {"at": 1, "w": 9}}, {"gate": "x"}]
    rooms = [{"name": "Zimmer", "points": [[0, 0], [4, 0], [4, 3], [0, 3]]},
             {"name": "Balkon", "points": [[4, 0], [6, 0], [6, 3], [4, 3]], "terrace": True, "railSides": sides},
             {"name": "Flur", "points": [[0, 3], [4, 3], [4, 5], [0, 5]], "railSides": [{"off": True}]}]
    layout, _, rep, _ = importer.build_layout(square_flat(rooms=rooms))
    by = {r["name"]: r for r in layout["floors"][0]["rooms"]}
    assert by["Balkon"]["railSides"] == [None, {"off": True}, {"from": 0.5, "to": 2.5, "gate": {"at": 1.5, "w": 0.8}}]   # one per edge (4)
    assert any(w["path"].endswith("railSides[3]") for w in rep.warnings) and "railSides" not in by["Flur"]   # only an open room
    again = {r["name"]: r for r in importer.build_layout(importer.layout_to_property(layout, "x"))[0]["floors"][0]["rooms"]}
    assert again["Balkon"]["railSides"] == by["Balkon"]["railSides"]
    one = importer._rail_sides(importer.Report(), "p", [{"gate": {"at": 1, "w": 9}}, {"gate": "x"}], 4)
    assert one == [{"gate": {"at": 1.0, "w": 2.5}}]


def test_the_floor_covering_of_a_room_survives_import_and_export():                    # parquet, tiles, concrete (#427)
    rooms = [{"name": "Wohnen", "points": [[0, 0], [4, 0], [4, 3], [0, 3]], "covering": "parquet"},
             {"name": "Bad", "points": [[4, 0], [7, 0], [7, 3], [4, 3]], "covering": "marmor"}]
    layout, _, rep, _ = importer.build_layout(square_flat(rooms=rooms))
    a, b = layout["floors"][0]["rooms"]
    assert a["covering"] == "parquet" and "covering" not in b                            # an unknown covering is left out: one colour
    again = importer.build_layout(importer.layout_to_property(layout, "x"))[0]["floors"][0]["rooms"][0]
    assert again["covering"] == "parquet"


def test_the_floor_coverings_are_the_same_in_the_importer_the_schema_and_the_browser():
    js = (APP / "static" / "finishes.js").read_text(encoding="utf-8")
    block = js[js.index("export const PATTERNS = {"):js.index("};", js.index("export const PATTERNS = {"))]
    places = {"F": ("floor",), "W": ("wall",), "A": ("facade",), "WA": ("wall", "facade")}
    browser = {k: places[on] for k, on in re.findall(r"^  (\w+): \{ on: (\w+),", block, re.M)}
    assert browser == importer.FINISHES                                                 # every pattern, for the same places (#448)
    assert importer.COVERINGS[:3] == ("parquet", "parquetLight", "parquetDark") and len(importer.COVERINGS) >= 25
    schema = json.loads((APP / "property.schema.json").read_text(encoding="utf-8"))
    assert tuple(json.dumps(schema).split('"covering": {"enum": ')[1].split("]")[0].strip("[").replace('"', "").split(", ")) == importer.COVERINGS
    side = json.dumps(schema["$defs"]["sideFinish"]["properties"]["pattern"]["enum"])
    assert json.loads(side) == [k for k, on in importer.FINISHES.items() if any(o != "floor" for o in on)]


def test_the_finishes_of_floors_and_walls_survive_import_and_export():          # #448
    rooms = [{"name": "Bad", "points": [[0, 0], [4, 0], [4, 3], [0, 3]], "covering": "herringbone",
              "floorLook": {"color": "#AABBCC", "size": 0.12, "angle": -45, "junk": 1},
              "wallLook": {"pattern": "woodchip", "color": "#ffffff"}, "wallBelow": {"pattern": "wMetro", "height": 9}},
             {"name": "Flur", "points": [[4, 0], [7, 0], [7, 3], [4, 3]], "floorLook": {"color": "#112233"},
              "wallLook": {"pattern": "parquet"}, "wallBelow": {"pattern": "nope"}}]
    layout, _, rep, _ = importer.build_layout(square_flat(rooms=rooms))
    a, b = layout["floors"][0]["rooms"]
    assert a["floorLook"] == {"color": "#aabbcc", "size": 0.12, "angle": 315.0}
    assert a["wallLook"] == {"pattern": "woodchip", "color": "#ffffff"}
    assert a["wallBelow"] == {"pattern": "wMetro", "height": 3.0}                        # at most 3 m
    assert not any(k in b for k in ("floorLook", "wallLook", "wallBelow"))              # no look without a covering, no parquet on walls
    spec = importer.layout_to_property(layout, "x")
    spec["building"]["floors"][0]["walls"][0]["faces"] = {"left": {"pattern": "wpDamask", "color2": "#c9a35a"}, "right": {"pattern": "parquet"}}
    again = importer.build_layout(spec)[0]["floors"][0]
    assert again["rooms"][0]["wallBelow"] == a["wallBelow"] and again["rooms"][0]["floorLook"] == a["floorLook"]
    assert again["walls"][0]["faces"] == {"left": {"pattern": "wpDamask", "color2": "#c9a35a"}}   # an accent wall; parquet is no wall
    assert importer.layout_to_property({"floors": [again]}, "x")["building"]["floors"][0]["walls"][0]["faces"] == again["walls"][0]["faces"]


def test_roof_boxes_move_with_the_building_origin():
    spec = {"schemaVersion": 1, "building": {"origin": [10, 20], "floors": [
        {"name": "EG", "kind": "floor", "rooms": [{"points": [[0, 0], [8, 0], [8, 5], [0, 5]]}]},
        {"name": "Dach", "kind": "roof", "roof": {"type": "gable", "box": {"x0": 0, "x1": 8, "z0": 0, "z1": 5},
                                                  "parts": [{"type": "flat", "box": {"x0": 8, "x1": 11, "z0": 0, "z1": 4}, "level": 0}]}}]}}
    layout, _, rep, _ = importer.build_layout(spec)
    roof = roof_of(layout)
    assert not rep.errors and roof["box"] == {"x0": 10, "x1": 18, "z0": 20, "z1": 25} and roof["parts"][0]["box"] == {"x0": 18, "x1": 21, "z0": 20, "z1": 24}


def test_things_on_the_roof_floor_survive_import_and_export():
    spec = {"schemaVersion": 1, "building": {"origin": [2, 3], "footprint": [[0, 0], [8, 0], [8, 5], [0, 5]], "floors": [
        {"name": "EG", "kind": "floor", "rooms": [{"points": [[0, 0], [8, 0], [8, 5], [0, 5]]}], "devices": [{"type": "inverter", "id": "wr", "x": 1, "z": 1}]},
        {"name": "Dach", "kind": "roof", "roof": {"type": "gable"}, "stairs": [{"type": "straight", "x": 1, "z": 1}],
         "devices": [{"type": "solarpanel", "id": "pv", "x": 4, "z": 3.5, "cols": 4, "rows": 2, "cables": [{"to": "wr", "route": "through"}]}]}]}}
    layout, _, rep, summary = importer.build_layout(spec)
    top = layout["floors"][-1]
    assert top["kind"] == "roof" and not top["walls"] and not top["stairs"] and any("no stairs" in w["message"] for w in rep.warnings)
    pv = top["devices"][0]
    assert (pv["type"], pv["x"], pv["z"], pv["cols"]) == ("solarpanel", 6, 6.5, 4) and pv["cables"][0]["to"] == layout["floors"][0]["devices"][0]["id"]
    back = importer.layout_to_property(layout)["building"]["floors"][-1]
    assert back["kind"] == "roof" and back["devices"][0]["type"] == "solarpanel" and back["devices"][0]["cables"][0]["route"] == "through"
    again, _, rep2, summary2 = importer.build_layout(importer.layout_to_property(layout))
    assert not rep2.errors and summary2["devices"] == summary["devices"] == 2
    plain = importer.layout_to_property(importer.build_layout(roof_house([]))[0])["building"]["floors"][-1]
    assert set(plain) == {"name", "kind", "roof"}                                   # a plain roof is exported as before



def test_the_tv_on_its_swivel_arm_keeps_its_size_swing_distance_and_tilt():
    f = square_flat(devices=[{"type": "tv_arm", "x": 1, "z": 1, "tvSize": "65", "armSwing": 30, "armReach": 0.25, "armTilt": -8, "ledEntity": "light.tv"},
                             {"type": "tv_arm", "x": 2, "z": 1, "tvSize": "groß", "armSwing": "rechts"}, {"type": "tv_arm", "x": 3, "z": 1, "tvSize": 75}])
    layout, _, rep, _ = importer.build_layout(f)
    a, b, c = layout["floors"][0]["devices"]
    assert (a["tvSize"], a["armSwing"], a["armReach"], a["armTilt"], a["ledEntity"]) == ("65", 30, 0.25, -8, "light.tv")
    assert "tvSize" not in b and "armSwing" not in b and c["tvSize"] == "75"       # not a size: the default; a number is fine
    assert [w for w in rep.warnings if "armSwing" in w["path"]]
    again = importer.build_layout(importer.layout_to_property(layout, "x"))[0]["floors"][0]["devices"]
    assert (again[0]["tvSize"], again[0]["armSwing"], again[0]["armReach"], again[0]["armTilt"]) == ("65", 30, 0.25, -8)


# ---------- the areas of the plot (#538)
def test_plot_areas_survive_import_and_export_and_match_yard_js():
    spec = {"schemaVersion": 1, "building": {"floors": [{"rooms": [{"name": "A", "points": [[0, 0], [8, 0], [8, 6], [0, 6]]}]}]},
            "plot": {"boundary": [[-5, -5], [13, -5], [13, 11], [-5, 11]],
                     "areas": [{"name": "Hof", "surface": "cobble", "points": [[8, 0], [12, 0], [12, 6], [8, 6]]},
                               {"surface": "lava", "points": [[0, 7], [3, 7], [3, 9]]}, {"points": [[0, 0], [1, 0]]}]}}
    layout, plot, rep, _ = importer.build_layout(spec)
    assert layout is None and any(e["path"] == "plot.areas[2].points" for e in rep.errors)          # an area without a shape is an error
    spec["plot"]["areas"].pop()
    layout, plot, rep, _ = importer.build_layout(spec)
    assert layout is not None and not rep.errors
    a = layout["plot"]["areas"]
    assert [x["surface"] for x in a] == ["cobble", "paving"] and a[0]["name"] == "Hof" and a[1]["name"] == "" and a[0]["id"] != a[1]["id"]
    assert any(w["path"] == "plot.areas[1].surface" for w in rep.warnings)
    back = importer.layout_to_property(layout, "x")
    assert back["plot"]["areas"][0] == {"name": "Hof", "surface": "cobble", "points": [[8, 0], [12, 0], [12, 6], [8, 6]]}
    assert "id" not in back["plot"]["areas"][1] and back["plot"]["boundary"] == spec["plot"]["boundary"]
    only, _, rep2, _ = importer.build_layout({**spec, "plot": {"areas": spec["plot"]["areas"][:1]}})    # areas without a boundary
    assert only["plot"] == {"areas": [{**a[0], "id": only["plot"]["areas"][0]["id"]}]} and not rep2.errors
    js = (APP / "static" / "yard.js").read_text(encoding="utf-8")
    assert re.findall(r"^  (\w+): \{ icon", js, re.M) == list(importer.YARD_SURFACES)
    assert int(re.search(r"MAX_AREAS = (\d+)", js).group(1)) == importer.YARD_MAX_AREAS
    schema = json.loads((APP / "property.schema.json").read_text(encoding="utf-8"))
    areas = schema["properties"]["plot"]["properties"]["areas"]
    assert areas["items"]["properties"]["surface"]["enum"] == list(importer.YARD_SURFACES) and areas["maxItems"] == importer.YARD_MAX_AREAS


def test_a_plateau_and_a_raised_room_survive_import_and_export_and_match_levels_js():
    """#566: an area with a height (a plateau), a room whose floor lies higher or lower, the outdoor steps"""
    spec = {"schemaVersion": 1, "building": {"floors": [{"rooms": [
                {"name": "A", "points": [[0, 0], [4, 0], [4, 6], [0, 6]], "raise": 0.456},
                {"name": "B", "points": [[4, 0], [8, 0], [8, 6], [4, 6]], "raise": -0.3, "steps": False},
                {"name": "C", "points": [[8, 0], [10, 0], [10, 6], [8, 6]], "raise": 9},
                {"name": "D", "points": [[10, 0], [12, 0], [12, 6], [10, 6]], "raise": 0}],
            "devices": [{"type": "steps", "x": 5, "z": -1, "rot": 180, "h": 0.9, "w": 1.5, "land": 1.2, "noRail": True}]}]},
            "plot": {"areas": [{"name": "Plateau", "surface": "slabs", "points": [[-1, -1], [13, -1], [13, 7], [-1, 7]], "rise": 0.9},
                               {"surface": "lawn", "points": [[20, 0], [24, 0], [24, 4]], "rise": 0.5, "edge": "slope", "wall": "brick"},
                               {"surface": "paving", "points": [[30, 0], [34, 0], [34, 4]], "rise": 0, "edge": "slope"}]}}
    layout, plot, rep, _ = importer.build_layout(spec)
    assert layout is not None and not rep.errors
    rooms = layout["floors"][0]["rooms"]
    assert [r.get("raise") for r in rooms] == [0.46, -0.3, None, None] and rooms[1]["steps"] is False and "steps" not in rooms[0]
    assert any(w["path"].endswith("rooms[2].raise") for w in rep.warnings)                          # 9 m: too high
    a = layout["plot"]["areas"]
    assert [(x.get("rise"), x.get("edge"), x.get("wall")) for x in a] == [(0.9, "wall", "stone"), (0.5, "slope", "brick"), (None, None, None)]
    assert any(w["path"] == "plot.areas[2].rise" for w in rep.warnings)
    st = layout["floors"][0]["devices"][0]
    assert (st["type"], st["h"], st["w"], st["land"], st["noRail"]) == ("steps", 0.9, 1.5, 1.2, True)
    back = importer.layout_to_property(layout, "x")
    assert back["plot"]["areas"][0] == {"name": "Plateau", "surface": "slabs", "points": spec["plot"]["areas"][0]["points"], "rise": 0.9, "edge": "wall", "wall": "stone"}
    br = back["building"]["floors"][0]["rooms"]
    assert br[0]["raise"] == 0.46 and br[1]["raise"] == -0.3 and br[1]["steps"] is False
    bd = back["building"]["floors"][0]["devices"][0]
    assert (bd["h"], bd["land"], bd["noRail"]) == (0.9, 1.2, True)
    js = (APP / "static" / "levels.js").read_text(encoding="utf-8")                              # the limits are those of levels.js
    assert re.search(r"maxRise: (\d+)", js).group(1) == str(importer.PLATEAU_MAX_RISE)
    assert re.search(r"maxRaise: (\d+)", js).group(1) == str(importer.ROOM_MAX_RAISE)
    assert re.search(r"EDGES = \[([^\]]*)\]", js).group(1).replace("'", "").split(", ") == list(importer.PLATEAU_EDGES)
    assert re.findall(r"^  (\w+): \{ icon", js, re.M) == list(importer.PLATEAU_WALLS)
    schema = json.loads((APP / "property.schema.json").read_text(encoding="utf-8"))
    ap = schema["properties"]["plot"]["properties"]["areas"]["items"]["properties"]
    assert ap["edge"]["enum"] == list(importer.PLATEAU_EDGES) and ap["wall"]["enum"] == list(importer.PLATEAU_WALLS) and ap["rise"]["maximum"] == importer.PLATEAU_MAX_RISE


# ---------- roof windows (Dachfenster, #643)
def test_roof_windows_are_imported_and_cleaned():
    house = roof_house([])
    house["building"]["roof"]["skylights"] = [{"side": "b", "pos": 0.3, "w": 1.14, "h": 1.4, "eave": 1.5}, {}, {"side": 5, "w": 9, "eave": -1}, "junk"]
    layout, _, rep, _ = importer.build_layout(house)
    s = roof_of(layout)["skylights"]
    assert s[0] == {"id": "sk1", "side": 1, "pos": 0.3, "w": 1.14, "h": 1.4, "eave": 1.5}
    assert s[1] == {"id": "sk2", "side": 0, "pos": 0.5, "w": 0.78, "h": 1.18}                  # defaults, no eave: the editor places it
    assert s[2]["side"] == 0 and s[2]["w"] == 0.78 and "eave" not in s[2]                     # bad values fall back
    paths = [w["path"] for w in rep.warnings]
    assert any(p.endswith("[2].side") for p in paths) and any(p.endswith("[2].w") for p in paths) and any(p.endswith("[2].eave") for p in paths)
    assert any(p.endswith("skylights[3]") for p in paths) and not rep.errors


def test_roof_windows_on_a_shed_roof_but_not_on_a_flat_one():
    house = roof_house([], "shed")
    house["building"]["roof"]["skylights"] = [{"pos": 0.5}]
    layout, _, rep, _ = importer.build_layout(house)
    assert len(roof_of(layout)["skylights"]) == 1 and not rep.warnings
    flat = roof_house([], "flat")
    flat["building"]["roof"]["skylights"] = [{"pos": 0.5}]
    layout, _, rep, _ = importer.build_layout(flat)
    assert "skylights" not in roof_of(layout) and any(w["path"].endswith("roof.skylights") for w in rep.warnings)


def test_schema_describes_roof_windows():
    schema = json.loads((APP / "property.schema.json").read_text(encoding="utf-8"))
    assert {"side", "pos", "w", "h", "eave"} <= set(schema["$defs"]["roof"]["properties"]["skylights"]["items"]["properties"])


def test_looks_roof_stair_opening_roundtrip():
    """5.11.0: the colour and cover of the roof (#752), a stair's covering and colours (#753), the colours of doors and windows (#754):
    imported, kept by the export and imported again; anything else is left out with a warning"""
    prop = {"schemaVersion": 1, "building": {"roof": {"type": "gable", "pitch": 35, "color": "#5C6066", "cover": "tiles"}, "floors": [{"name": "EG", "kind": "floor",
            "footprint": [[0, 0], [8, 0], [8, 6], [0, 6]], "rooms": [{"name": "Diele", "points": [[0, 0], [8, 0], [8, 6], [0, 6]]}],
            "openings": [{"type": "door", "at": [4, 0], "look": {"leaf": "#FFFFFF", "frame": "#3a3e43"}}, {"type": "window", "at": [8, 3], "look": {"leaf": "#ffffff", "frame": "#2e3338"}}],
            "stairs": [{"type": "spiral", "x": 2, "z": 3, "covering": "parquet", "floorLook": {"color": "#8f6a48"}, "riser": "#f2f0ea", "rail": "#232528", "color": "nope"}]}]}}
    layout, _, rep, _ = importer.build_layout(prop)
    roof = next(f for f in layout["floors"] if f["kind"] == "roof")["roof"]
    assert roof["color"] == "#5c6066" and roof["cover"] == "tiles"
    ops = {o["type"]: o for w in layout["floors"][0]["walls"] for o in w["openings"]}
    assert ops["door"]["look"] == {"leaf": "#ffffff", "frame": "#3a3e43"}
    assert ops["window"]["look"] == {"frame": "#2e3338"}, "a window has no leaf"
    st = layout["floors"][0]["stairs"][0]
    assert (st["covering"], st["floorLook"], st["riser"], st["rail"]) == ("parquet", {"color": "#8f6a48"}, "#f2f0ea", "#232528") and "color" not in st
    assert any(w["path"].endswith("stairs[0].color") for w in rep.warnings)
    again = importer.build_layout(importer.layout_to_property(layout, "x"))[0]
    assert next(f for f in again["floors"] if f["kind"] == "roof")["roof"]["cover"] == "tiles"
    assert {o["type"]: o.get("look") for w in again["floors"][0]["walls"] for o in w["openings"]} == {"door": ops["door"]["look"], "window": ops["window"]["look"]}
    assert again["floors"][0]["stairs"][0]["rail"] == "#232528"
    _, _, rep2, _ = importer.build_layout({**prop, "building": {**prop["building"], "roof": {"type": "gable", "cover": "straw"}}})
    assert any(w["path"].endswith("roof.cover") for w in rep2.warnings)



def test_stair_own_height_and_spiral_walkway_survive_import_and_match_stairs_js():
    """5.28.5: a stair's own height ("h", e.g. a spiral from the garden up to a roof terrace) and a spiral's walkway at the top ("exit")"""
    js = (Path(__file__).parent.parent / "floorplan3d" / "rootfs" / "app" / "static" / "stairs.js").read_text(encoding="utf-8")
    assert re.search(r"MIN_STAIR_H = ([\d.]+), MAX_STAIR_H = (\d+)", js).groups() == tuple(str(v) for v in importer.STAIR_H)
    assert int(re.search(r"MAX_EXIT = (\d+)", js).group(1)) == importer.STAIR_MAX_EXIT
    layout, _, rep, _ = importer.build_layout(_stairs_spec([{"type": "spiral", "x": 0, "z": 0, "h": 3.456, "exit": 1.2},
                                                           {"type": "straight", "x": 4, "z": 0, "h": 12, "exit": 1},
                                                           {"type": "spiral", "x": 8, "z": 0, "exit": 0}]))
    a, b, c = layout["floors"][0]["stairs"]
    assert a["h"] == 3.46 and a["exit"] == 1.2
    assert "h" not in b and "exit" not in b and "exit" not in c
    assert any(".h" in str(w) for w in rep.warnings) and any(".exit" in str(w) for w in rep.warnings)


def test_dormers_on_their_own_823():
    """5.38.0 (#823, rhiermei): red tiles on the house, the dormers clad in zinc grey sheet metal: the roof's look for all dormers, one
    dormer's own look and cheeks (the example of the issue); kept by the export; anything else left out with a warning"""
    prop = roof_house([{"side": "a", "pos": 0.3, "look": {"color": "#A9AEB3", "cover": "metal"}, "cheeks": "metal"},
                       {"side": "b", "pos": 0.6, "cheeks": "facade"},
                       {"side": "b", "pos": 0.2, "look": {"color": "blue", "cover": "straw"}, "cheeks": "glass", "cheekColor": "#123456"}])
    prop["building"]["roof"].update({"cover": "tiles", "dormerLook": {"color": "#9aa1a8", "cover": "metal"}, "dormerCheeks": "metal", "dormerCheekColor": "#C2C7CC"})
    layout, _, rep, _ = importer.build_layout(prop)
    roof = roof_of(layout)
    assert roof["dormerLook"] == {"color": "#9aa1a8", "cover": "metal"} and roof["dormerCheeks"] == "metal" and roof["dormerCheekColor"] == "#c2c7cc"
    d = roof["dormers"]
    assert d[0]["look"] == {"color": "#a9aeb3", "cover": "metal"} and d[0]["cheeks"] == "metal" and "cheekColor" not in d[0]
    assert d[1]["cheeks"] == "facade" and "look" not in d[1]
    assert d[2]["look"] == {} and "cheeks" not in d[2] and "cheekColor" not in d[2]
    paths = {w["path"].split(".")[-1] for w in rep.warnings}
    assert {"color", "cover", "cheeks", "cheekColor"} <= paths and not rep.errors
    again = importer.build_layout(importer.layout_to_property(layout, "x"))[0]
    r2 = roof_of(again)
    assert r2["dormerLook"] == roof["dormerLook"] and r2["dormerCheeks"] == "metal" and r2["dormers"][0]["look"] == d[0]["look"] and r2["dormers"][1]["cheeks"] == "facade"
    _, _, rep2, _ = importer.build_layout({**prop, "building": {**prop["building"], "roof": {"type": "gable", "dormerCheeks": "facade", "dormerCheekColor": "#ffffff", "dormerLook": "zinc"}}})
    r3 = roof_of(importer.build_layout({**prop, "building": {**prop["building"], "roof": {"type": "gable", "dormerCheeks": "facade"}}})[0])
    assert "dormerCheeks" not in r3, "like the facade is how they are anyway"
    assert {w["path"].split(".")[-1] for w in rep2.warnings} >= {"dormerCheekColor", "dormerLook"}


def test_schema_describes_dormer_looks():
    schema = json.loads((APP / "property.schema.json").read_text(encoding="utf-8"))
    roof = schema["$defs"]["roof"]["properties"]
    assert {"dormerLook", "dormerCheeks", "dormerCheekColor"} <= set(roof)
    assert {"look", "cheeks", "cheekColor"} <= set(roof["dormers"]["items"]["properties"])
