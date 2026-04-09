using System.Collections.Generic;
using UnityEngine;

namespace Nordheim.AI
{
    /// <summary>
    /// Lightweight Behavior Tree implementation.
    /// Supports Composite (Selector, Sequence, Parallel), Decorator, and Leaf nodes.
    /// </summary>
    public enum NodeStatus { Running, Success, Failure }

    public abstract class BTNode
    {
        public abstract NodeStatus Evaluate(Blackboard bb);
        public virtual void Reset() { }
    }

    /// <summary>
    /// Shared data accessible by all nodes in a behavior tree.
    /// </summary>
    public class Blackboard
    {
        private readonly Dictionary<string, object> data = new Dictionary<string, object>();

        public void Set<T>(string key, T value) => data[key] = value;

        public T Get<T>(string key, T defaultValue = default)
        {
            if (data.TryGetValue(key, out var val) && val is T typed)
                return typed;
            return defaultValue;
        }

        public bool Has(string key) => data.ContainsKey(key);
        public void Remove(string key) => data.Remove(key);
        public void Clear() => data.Clear();
    }

    // === COMPOSITES ===

    public class Selector : BTNode
    {
        private readonly List<BTNode> children;
        private int currentChild;

        public Selector(params BTNode[] children)
        {
            this.children = new List<BTNode>(children);
        }

        public override NodeStatus Evaluate(Blackboard bb)
        {
            for (int i = currentChild; i < children.Count; i++)
            {
                var status = children[i].Evaluate(bb);
                switch (status)
                {
                    case NodeStatus.Running:
                        currentChild = i;
                        return NodeStatus.Running;
                    case NodeStatus.Success:
                        currentChild = 0;
                        return NodeStatus.Success;
                }
            }
            currentChild = 0;
            return NodeStatus.Failure;
        }

        public override void Reset()
        {
            currentChild = 0;
            foreach (var c in children) c.Reset();
        }
    }

    public class Sequence : BTNode
    {
        private readonly List<BTNode> children;
        private int currentChild;

        public Sequence(params BTNode[] children)
        {
            this.children = new List<BTNode>(children);
        }

        public override NodeStatus Evaluate(Blackboard bb)
        {
            for (int i = currentChild; i < children.Count; i++)
            {
                var status = children[i].Evaluate(bb);
                switch (status)
                {
                    case NodeStatus.Running:
                        currentChild = i;
                        return NodeStatus.Running;
                    case NodeStatus.Failure:
                        currentChild = 0;
                        return NodeStatus.Failure;
                }
            }
            currentChild = 0;
            return NodeStatus.Success;
        }

        public override void Reset()
        {
            currentChild = 0;
            foreach (var c in children) c.Reset();
        }
    }

    public class ParallelNode : BTNode
    {
        private readonly List<BTNode> children;
        private readonly int successThreshold;

        public ParallelNode(int successThreshold, params BTNode[] children)
        {
            this.children = new List<BTNode>(children);
            this.successThreshold = successThreshold;
        }

        public override NodeStatus Evaluate(Blackboard bb)
        {
            int successes = 0;
            int failures = 0;

            foreach (var child in children)
            {
                var status = child.Evaluate(bb);
                if (status == NodeStatus.Success) successes++;
                else if (status == NodeStatus.Failure) failures++;
            }

            if (successes >= successThreshold) return NodeStatus.Success;
            if (failures >= children.Count - successThreshold + 1) return NodeStatus.Failure;
            return NodeStatus.Running;
        }
    }

    // === DECORATORS ===

    public class Inverter : BTNode
    {
        private readonly BTNode child;
        public Inverter(BTNode child) => this.child = child;

        public override NodeStatus Evaluate(Blackboard bb)
        {
            var status = child.Evaluate(bb);
            return status switch
            {
                NodeStatus.Success => NodeStatus.Failure,
                NodeStatus.Failure => NodeStatus.Success,
                _ => status
            };
        }
    }

    public class Repeater : BTNode
    {
        private readonly BTNode child;
        private readonly int repeatCount; // -1 = infinite
        private int currentCount;

        public Repeater(BTNode child, int repeatCount = -1)
        {
            this.child = child;
            this.repeatCount = repeatCount;
        }

        public override NodeStatus Evaluate(Blackboard bb)
        {
            var status = child.Evaluate(bb);
            if (status == NodeStatus.Running) return NodeStatus.Running;

            currentCount++;
            if (repeatCount > 0 && currentCount >= repeatCount)
            {
                currentCount = 0;
                return NodeStatus.Success;
            }

            child.Reset();
            return NodeStatus.Running;
        }

        public override void Reset() { currentCount = 0; child.Reset(); }
    }

    public class CooldownDecorator : BTNode
    {
        private readonly BTNode child;
        private readonly float cooldown;
        private float lastExecution = -999f;

        public CooldownDecorator(BTNode child, float cooldown)
        {
            this.child = child;
            this.cooldown = cooldown;
        }

        public override NodeStatus Evaluate(Blackboard bb)
        {
            if (Time.time - lastExecution < cooldown)
                return NodeStatus.Failure;

            var status = child.Evaluate(bb);
            if (status != NodeStatus.Running)
                lastExecution = Time.time;
            return status;
        }
    }

    public class ConditionalDecorator : BTNode
    {
        private readonly BTNode child;
        private readonly System.Func<Blackboard, bool> condition;

        public ConditionalDecorator(System.Func<Blackboard, bool> condition, BTNode child)
        {
            this.condition = condition;
            this.child = child;
        }

        public override NodeStatus Evaluate(Blackboard bb)
        {
            return condition(bb) ? child.Evaluate(bb) : NodeStatus.Failure;
        }
    }

    // === LEAF NODES (Actions) ===

    public class ActionNode : BTNode
    {
        private readonly System.Func<Blackboard, NodeStatus> action;
        public ActionNode(System.Func<Blackboard, NodeStatus> action) => this.action = action;
        public override NodeStatus Evaluate(Blackboard bb) => action(bb);
    }

    public class ConditionNode : BTNode
    {
        private readonly System.Func<Blackboard, bool> condition;
        public ConditionNode(System.Func<Blackboard, bool> condition) => this.condition = condition;
        public override NodeStatus Evaluate(Blackboard bb) => condition(bb) ? NodeStatus.Success : NodeStatus.Failure;
    }

    /// <summary>
    /// The root behavior tree runner.
    /// </summary>
    public class BehaviorTree
    {
        public BTNode Root { get; set; }
        public Blackboard Blackboard { get; } = new Blackboard();

        public BehaviorTree(BTNode root)
        {
            Root = root;
        }

        public NodeStatus Tick()
        {
            return Root?.Evaluate(Blackboard) ?? NodeStatus.Failure;
        }

        public void Reset()
        {
            Root?.Reset();
        }
    }
}
