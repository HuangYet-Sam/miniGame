'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Plus, Trash2, Users, User, Briefcase, Building, Star, Eye, Target, FileText, Trophy } from 'lucide-react';
import { Judge } from './types';
import JudgeAvatarSelector from './JudgeAvatarSelector';

interface JudgesSectionProps {
  judges: Judge[];
  addJudge: () => void;
  removeJudge: (index: number) => void;
  updateJudge: (index: number, field: keyof Judge, value: unknown) => void;
}

export default function JudgesSection({
  judges,
  addJudge,
  removeJudge,
  updateJudge,
}: JudgesSectionProps) {
  return (
    <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200 shadow-lg overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-purple-100 to-indigo-100 border-b border-purple-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg mr-3 shadow-lg">
              <Users className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                👨‍⚖️ 专家评委团
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                配置活动评委信息
              </CardDescription>
            </div>
          </div>
          <Button onClick={addJudge} size="sm" className="bg-white text-purple-600 hover:bg-purple-50 shadow-lg border-purple-200">
            <Plus className="h-4 w-4 mr-2" />
            添加评委
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {judges.map((judge, index) => (
            <div key={judge.id} className="bg-card rounded-xl border border-purple-200 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 border-b border-purple-100">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-foreground flex items-center">
                    <User className="h-4 w-4 mr-2 text-purple-500" />
                    评委 {index + 1}
                  </h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeJudge(index)}
                    className="text-red-500 hover:text-red-700 border-red-200 hover:bg-red-50 shadow-sm"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="p-4 space-y-4">
                {/* 基本信息 */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-foreground flex items-center">
                      <User className="h-4 w-4 mr-1 text-purple-500" />
                      姓名
                    </Label>
                    <Input
                      value={judge.name}
                      onChange={(e) => updateJudge(index, 'name', e.target.value)}
                      placeholder="评委姓名"
                      className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-card shadow-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-foreground flex items-center">
                      <Briefcase className="h-4 w-4 mr-1 text-indigo-500" />
                      职位
                    </Label>
                    <Input
                      value={judge.title}
                      onChange={(e) => updateJudge(index, 'title', e.target.value)}
                      placeholder="职位头衔"
                      className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-card shadow-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-foreground flex items-center">
                      <Building className="h-4 w-4 mr-1 text-blue-500" />
                      公司
                    </Label>
                    <Input
                      value={judge.company}
                      onChange={(e) => updateJudge(index, 'company', e.target.value)}
                      placeholder="所属公司"
                      className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-card shadow-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-foreground flex items-center">
                      <Star className="h-4 w-4 mr-1 text-yellow-500" />
                      权威评分
                    </Label>
                    <Input
                      value={judge.rating}
                      onChange={(e) => updateJudge(index, 'rating', e.target.value)}
                      placeholder="例如：9.5 或 A+ 或 ★★★★★"
                      className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-card shadow-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-foreground flex items-center">
                      <Eye className="h-4 w-4 mr-1 text-green-500" />
                      头像设置
                    </Label>
                    <JudgeAvatarSelector
                      currentAvatar={judge.avatar}
                      onAvatarChange={(avatar) => updateJudge(index, 'avatar', avatar)}
                    />
                  </div>
                </div>

                {/* 揭晓状态控制 */}
                <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-3 rounded-lg border border-purple-200">
                  <div className="flex items-center space-x-3">
                    <Switch
                      checked={judge.isRevealed}
                      onCheckedChange={(checked) => updateJudge(index, 'isRevealed', checked)}
                      className="data-[state=checked]:bg-purple-600"
                    />
                    <Label className="text-sm font-medium text-foreground flex items-center cursor-pointer">
                      <Eye className="h-4 w-4 mr-1 text-purple-500" />
                      {judge.isRevealed ? '已揭晓评委' : '神秘评委'}
                    </Label>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 ml-8">
                    {judge.isRevealed ? '评委信息将完整展示' : '评委信息将以神秘卡片形式展示'}
                  </p>
                </div>

                {/* 详细信息（仅在已揭晓时显示） */}
                {judge.isRevealed && (
                  <div className="space-y-4 border-t border-purple-100 pt-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-foreground flex items-center">
                        <FileText className="h-4 w-4 mr-1 text-blue-500" />
                        个人简介
                      </Label>
                      <Textarea
                        value={judge.bio || ''}
                        onChange={(e) => updateJudge(index, 'bio', e.target.value)}
                        placeholder="请输入评委的个人简介..."
                        rows={3}
                        className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-card shadow-sm resize-none"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-foreground flex items-center">
                        <Target className="h-4 w-4 mr-1 text-green-500" />
                        专业领域
                      </Label>
                      <div className="bg-card rounded-lg p-3 border border-purple-200 shadow-sm">
                        <div className="flex flex-wrap gap-2 mb-3">
                          {(judge.expertise || []).map((skill, skillIdx) => (
                            <Badge key={skillIdx} variant="outline" className="flex items-center space-x-1 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border-green-300 px-2 py-1">
                              <span>{skill}</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-3 w-3 p-0 hover:bg-red-100 rounded-full"
                                onClick={() => {
                                  const newExpertise = (judge.expertise || []).filter((_, i) => i !== skillIdx);
                                  updateJudge(index, 'expertise', newExpertise);
                                }}
                              >
                                <Trash2 className="h-2 w-2 text-red-500" />
                              </Button>
                            </Badge>
                          ))}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newSkill = prompt('输入专业领域:');
                            if (newSkill) {
                              const newExpertise = [...(judge.expertise || []), newSkill];
                              updateJudge(index, 'expertise', newExpertise);
                            }
                          }}
                          className="border-dashed border-green-400 text-green-600 hover:bg-green-50"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          添加专业领域
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-foreground flex items-center">
                        <Trophy className="h-4 w-4 mr-1 text-yellow-500" />
                        主要成就
                      </Label>
                      <div className="bg-card rounded-lg p-3 border border-purple-200 shadow-sm">
                        <div className="space-y-2 mb-3">
                          {(judge.achievements || []).map((achievement, achIdx) => (
                            <div key={achIdx} className="flex items-center space-x-2 bg-gradient-to-r from-yellow-50 to-amber-50 p-2 rounded border border-yellow-200">
                              <Trophy className="h-3 w-3 text-yellow-500 flex-shrink-0" />
                              <span className="text-sm text-foreground flex-1">{achievement}</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 hover:bg-red-100 rounded-full"
                                onClick={() => {
                                  const newAchievements = (judge.achievements || []).filter((_, i) => i !== achIdx);
                                  updateJudge(index, 'achievements', newAchievements);
                                }}
                              >
                                <Trash2 className="h-3 w-3 text-red-500" />
                              </Button>
                            </div>
                          ))}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newAchievement = prompt('输入主要成就:');
                            if (newAchievement) {
                              const newAchievements = [...(judge.achievements || []), newAchievement];
                              updateJudge(index, 'achievements', newAchievements);
                            }
                          }}
                          className="border-dashed border-yellow-400 text-yellow-600 hover:bg-yellow-50"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          添加成就
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
