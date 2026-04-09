using System.Collections.Generic;
using UnityEngine;

namespace Nordheim.ProceduralGen
{
    /// <summary>
    /// BSP (Binary Space Partition) algorithm for room layout generation.
    /// Subdivides space into rooms and generates a connectivity graph.
    /// </summary>
    public static class LayoutGenerator
    {
        /// <summary>
        /// Generate a dungeon layout using BSP.
        /// </summary>
        public static LayoutResult GenerateBSP(int width, int height, int minRooms, int maxRooms)
        {
            var result = new LayoutResult
            {
                Rooms = new List<RoomData>(),
                Corridors = new List<CorridorData>()
            };

            // Create BSP tree
            var root = new BSPNode(0, 0, width, height);
            SplitNode(root, 0, 5); // max 5 depth levels

            // Extract leaves (actual rooms)
            var leaves = new List<BSPNode>();
            GetLeaves(root, leaves);

            // Create rooms within each leaf
            foreach (var leaf in leaves)
            {
                var room = CreateRoomInLeaf(leaf);
                if (room != null)
                    result.Rooms.Add(room);

                if (result.Rooms.Count >= maxRooms) break;
            }

            // Ensure minimum room count
            while (result.Rooms.Count < minRooms && result.Rooms.Count < leaves.Count)
            {
                // Try to create rooms in unused leaves
                foreach (var leaf in leaves)
                {
                    if (result.Rooms.Count >= minRooms) break;
                    bool hasRoom = false;
                    foreach (var r in result.Rooms)
                    {
                        if (r.X >= leaf.X && r.X < leaf.X + leaf.Width)
                        {
                            hasRoom = true;
                            break;
                        }
                    }
                    if (!hasRoom)
                    {
                        var room = CreateRoomInLeaf(leaf);
                        if (room != null) result.Rooms.Add(room);
                    }
                }
                break; // Prevent infinite loop
            }

            // Connect rooms with corridors (connect siblings in BSP tree)
            ConnectRooms(root, result.Rooms, result.Corridors);

            return result;
        }

        private static void SplitNode(BSPNode node, int depth, int maxDepth)
        {
            if (depth >= maxDepth) return;

            int minSize = Core.GameConstants.ProceduralGen.MinRoomSize * 2;
            if (node.Width < minSize && node.Height < minSize) return;

            // Choose split direction
            bool splitHorizontal;
            if (node.Width > node.Height * 1.25f)
                splitHorizontal = false; // split vertically (reduce width)
            else if (node.Height > node.Width * 1.25f)
                splitHorizontal = true; // split horizontally (reduce height)
            else
                splitHorizontal = Random.value > 0.5f;

            if (splitHorizontal)
            {
                if (node.Height < minSize) return;
                int split = Random.Range(node.Height / 3, node.Height * 2 / 3);
                node.Left = new BSPNode(node.X, node.Y, node.Width, split);
                node.Right = new BSPNode(node.X, node.Y + split, node.Width, node.Height - split);
            }
            else
            {
                if (node.Width < minSize) return;
                int split = Random.Range(node.Width / 3, node.Width * 2 / 3);
                node.Left = new BSPNode(node.X, node.Y, split, node.Height);
                node.Right = new BSPNode(node.X + split, node.Y, node.Width - split, node.Height);
            }

            SplitNode(node.Left, depth + 1, maxDepth);
            SplitNode(node.Right, depth + 1, maxDepth);
        }

        private static void GetLeaves(BSPNode node, List<BSPNode> leaves)
        {
            if (node == null) return;
            if (node.Left == null && node.Right == null)
            {
                leaves.Add(node);
                return;
            }
            GetLeaves(node.Left, leaves);
            GetLeaves(node.Right, leaves);
        }

        private static RoomData CreateRoomInLeaf(BSPNode leaf)
        {
            int minSize = Core.GameConstants.ProceduralGen.MinRoomSize;
            int maxW = Mathf.Min(leaf.Width - 2, Core.GameConstants.ProceduralGen.MaxRoomSize);
            int maxH = Mathf.Min(leaf.Height - 2, Core.GameConstants.ProceduralGen.MaxRoomSize);

            if (maxW < minSize || maxH < minSize) return null;

            int roomW = Random.Range(minSize, maxW + 1);
            int roomH = Random.Range(minSize, maxH + 1);
            int roomX = leaf.X + Random.Range(1, leaf.Width - roomW);
            int roomY = leaf.Y + Random.Range(1, leaf.Height - roomH);

            return new RoomData
            {
                X = roomX,
                Y = roomY,
                Width = roomW,
                Height = roomH,
                Type = RoomType.Normal
            };
        }

        private static void ConnectRooms(BSPNode node, List<RoomData> rooms, List<CorridorData> corridors)
        {
            if (node == null) return;
            if (node.Left == null || node.Right == null) return;

            ConnectRooms(node.Left, rooms, corridors);
            ConnectRooms(node.Right, rooms, corridors);

            // Find a room in each child subtree and connect them
            var leftRoom = GetRoomInNode(node.Left, rooms);
            var rightRoom = GetRoomInNode(node.Right, rooms);

            if (leftRoom != null && rightRoom != null)
            {
                CreateCorridor(leftRoom, rightRoom, corridors);
            }
        }

        private static RoomData GetRoomInNode(BSPNode node, List<RoomData> rooms)
        {
            if (node == null) return null;

            foreach (var room in rooms)
            {
                if (room.X >= node.X && room.X < node.X + node.Width &&
                    room.Y >= node.Y && room.Y < node.Y + node.Height)
                {
                    return room;
                }
            }

            // Check children
            var leftRoom = GetRoomInNode(node.Left, rooms);
            if (leftRoom != null) return leftRoom;
            return GetRoomInNode(node.Right, rooms);
        }

        private static void CreateCorridor(RoomData roomA, RoomData roomB, List<CorridorData> corridors)
        {
            var centerA = roomA.Center;
            var centerB = roomB.Center;

            // L-shaped corridor
            if (Random.value > 0.5f)
            {
                // Horizontal then vertical
                corridors.Add(new CorridorData
                {
                    StartX = (int)centerA.x,
                    StartY = (int)centerA.z,
                    EndX = (int)centerB.x,
                    EndY = (int)centerA.z
                });
                corridors.Add(new CorridorData
                {
                    StartX = (int)centerB.x,
                    StartY = (int)centerA.z,
                    EndX = (int)centerB.x,
                    EndY = (int)centerB.z
                });
            }
            else
            {
                // Vertical then horizontal
                corridors.Add(new CorridorData
                {
                    StartX = (int)centerA.x,
                    StartY = (int)centerA.z,
                    EndX = (int)centerA.x,
                    EndY = (int)centerB.z
                });
                corridors.Add(new CorridorData
                {
                    StartX = (int)centerA.x,
                    StartY = (int)centerB.z,
                    EndX = (int)centerB.x,
                    EndY = (int)centerB.z
                });
            }
        }

        private class BSPNode
        {
            public int X, Y, Width, Height;
            public BSPNode Left, Right;

            public BSPNode(int x, int y, int w, int h)
            {
                X = x; Y = y; Width = w; Height = h;
            }
        }
    }

    public class LayoutResult
    {
        public List<RoomData> Rooms;
        public List<CorridorData> Corridors;
    }
}
