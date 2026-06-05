'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Clock, Target, Calendar, Activity, FileText, Smile } from 'lucide-react';
import { EventInfo } from './types';

interface TimelineSectionProps {
  eventInfo: EventInfo;
  setEventInfo: React.Dispatch<React.SetStateAction<EventInfo>>;
  addTimelineItem: () => void;
  removeTimelineItem: (index: number) => void;
  updateTimelineItem: (index: number, field: string, value: unknown) => void;
}

export default function TimelineSection({
  eventInfo,
  setEventInfo,
  addTimelineItem,
  removeTimelineItem,
  updateTimelineItem,
}: TimelineSectionProps) {
  return (
    <Card className="bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 border-purple-300 shadow-xl overflow-hidden relative">
      {/* 游戏风格背景装饰 */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-4 left-4 w-16 h-16 bg-gradient-to-br from-purple-400 to-blue-400 rounded-full blur-xl"></div>
        <div className="absolute top-8 right-8 w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-400 rounded-full blur-lg"></div>
        <div className="absolute bottom-6 left-1/3 w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full blur-2xl"></div>
      </div>
      
      <CardHeader className="bg-gradient-to-r from-purple-100 via-blue-100 to-cyan-100 border-b border-purple-200 relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-2 bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-500 rounded-xl mr-3 shadow-lg relative overflow-hidden">
              <div className="absolute inset-0 bg-white opacity-20 animate-pulse"></div>
              <Clock className="h-5 w-5 text-white relative z-10" />
            </div>
            <div>
              <CardTitle className="text-lg font-bold text-foreground tracking-wide flex items-center">
                🎮 游戏故事线配置
                <div className="ml-2 px-2 py-1 bg-gradient-to-r from-purple-500 to-blue-500 text-white text-xs rounded-full shadow-sm">
                  GAME
                </div>
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                配置游戏化的赛程时间线，打造沉浸式体验
              </CardDescription>
            </div>
          </div>
          <Button onClick={addTimelineItem} size="sm" className="bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:from-purple-600 hover:to-blue-600 shadow-lg border-0 relative overflow-hidden group">
            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity"></div>
            <Plus className="h-4 w-4 mr-2 relative z-10" />
            <span className="relative z-10">添加关卡</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-4 relative">
        {/* 游戏风格时间轴连接线 */}
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-400 via-blue-400 to-cyan-400 opacity-30"></div>
        
        <div className="space-y-3">
          {(eventInfo.timeline || []).map((item, index) => (
            <div key={index} className="relative bg-white/80 backdrop-blur-sm rounded-xl border border-purple-200 shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden">
              {/* 游戏风格背景装饰 */}
              <div className="absolute inset-0 bg-gradient-to-r from-purple-50/50 via-blue-50/50 to-cyan-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              {/* 时间轴节点 */}
              <div className="absolute -left-6 top-1/2 transform -translate-y-1/2 z-10">
                <div className={`w-4 h-4 rounded-full border-2 shadow-lg ${
                  item.status === 'completed' ? 'bg-gradient-to-r from-green-400 to-emerald-400 border-green-300' :
                  item.status === 'current' ? 'bg-gradient-to-r from-blue-400 to-cyan-400 border-blue-300 animate-pulse' :
                  'bg-gradient-to-r from-gray-300 to-gray-400 border-border'
                }`}>
                  {item.status === 'completed' && (
                    <div className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-30"></div>
                  )}
                  {item.status === 'current' && (
                    <div className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-40"></div>
                  )}
                </div>
              </div>
              
              <div className="space-y-3 p-4 relative z-10">
                {/* 第一行：关卡名称和时间节点 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground flex items-center">
                      <Target className="h-3 w-3 mr-1 text-purple-500" />
                      关卡名称
                    </Label>
                    <Input
                      value={item.phase}
                      onChange={(e) => updateTimelineItem(index, 'phase', e.target.value)}
                      placeholder="输入关卡名称"
                      className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-white/90 shadow-sm text-sm h-8"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground flex items-center">
                      <Calendar className="h-3 w-3 mr-1 text-blue-500" />
                      时间节点
                    </Label>
                    <Input
                      value={item.date}
                      onChange={(e) => updateTimelineItem(index, 'date', e.target.value)}
                      placeholder="设置时间"
                      className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-white/90 shadow-sm text-sm h-8"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground flex items-center">
                      <Activity className="h-3 w-3 mr-1 text-cyan-500" />
                      关卡状态
                    </Label>
                    <select
                      className="w-full p-1.5 border border-purple-200 rounded-md focus:border-purple-500 focus:ring-purple-500 bg-white/90 shadow-sm text-sm h-8"
                      value={item.status}
                      onChange={(e) => updateTimelineItem(index, 'status', e.target.value)}
                    >
                      <option value="upcoming">🔒 待解锁</option>
                      <option value="current">⚡ 进行中</option>
                      <option value="completed">✅ 已完成</option>
                    </select>
                  </div>
                </div>
                
                {/* 第二行：环节简介和图标 */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="md:col-span-3 space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground flex items-center">
                      <FileText className="h-3 w-3 mr-1 text-emerald-500" />
                      环节简介
                    </Label>
                    <Input
                      value={item.description || ''}
                      onChange={(e) => updateTimelineItem(index, 'description', e.target.value)}
                      placeholder="如：荣耀时刻到来，见证冠军诞生"
                      className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-white/90 shadow-sm text-sm h-8"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground flex items-center">
                      <Smile className="h-3 w-3 mr-1 text-yellow-500" />
                      图标
                    </Label>
                    <select
                      className="w-full p-1.5 border border-purple-200 rounded-md focus:border-purple-500 focus:ring-purple-500 bg-white/90 shadow-sm text-sm h-8"
                      value={item.icon || '🎮'}
                      onChange={(e) => updateTimelineItem(index, 'icon', e.target.value)}
                    >
                      <option value="🚀">🚀 报名阶段</option>
                      <option value="💎">💎 作品提交</option>
                      <option value="🔍">🔍 初审阶段</option>
                      <option value="⚔️">⚔️ 决赛答辩</option>
                      <option value="👑">👑 颁奖典礼</option>
                      <option value="🎮">🎮 游戏环节</option>
                      <option value="🏆">🏆 竞赛环节</option>
                      <option value="🎯">🎯 目标达成</option>
                      <option value="⭐">⭐ 重要节点</option>
                      <option value="🎊">🎊 庆祝活动</option>
                    </select>
                  </div>
                </div>
                
                {/* 删除按钮 */}
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeTimelineItem(index)}
                    className="text-red-500 hover:text-red-700 border-red-200 hover:bg-red-50 shadow-sm h-8 w-8 p-0 group/btn"
                  >
                    <Trash2 className="h-3 w-3 group-hover/btn:scale-110 transition-transform" />
                  </Button>
                </div>
              </div>
              
              {/* 游戏风格状态指示器 */}
              <div className="absolute top-2 right-2">
                <div className={`w-2 h-2 rounded-full ${
                  item.status === 'completed' ? 'bg-green-400 shadow-green-400/50' :
                  item.status === 'current' ? 'bg-blue-400 shadow-blue-400/50 animate-pulse' :
                  'bg-gray-300 shadow-gray-300/50'
                } shadow-lg`}></div>
              </div>
            </div>
          ))}
          
          {/* 空状态提示 */}
          {(eventInfo.timeline || []).length === 0 && (
            <div className="text-center py-12 bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border-2 border-dashed border-purple-300">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full flex items-center justify-center">
                <Clock className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">开始创建游戏故事线</h3>
              <p className="text-sm text-muted-foreground mb-4">添加关卡节点，构建精彩的游戏时间线</p>
              <Button onClick={addTimelineItem} className="bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:from-purple-600 hover:to-blue-600">
                <Plus className="h-4 w-4 mr-2" />
                添加第一个关卡
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
